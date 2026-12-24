import { ActionVariableTypes, Property, ReturnType, SystemProperty } from "./WidgetXml";
import { systemTextsProperty } from "./generateSystemTexts";
import { capitalizeFirstLetter, commasAnd, extractProperties, templateInterface } from "./helpers";

export function generateClientTypes(
    widgetName: string,
    properties: Property[],
    systemProperties: SystemProperty[],
    isNative: boolean
): string[] {
    function resolveProp(key: string) {
        return properties.find(p => p.$.key === key);
    }

    const isLabeled = systemProperties.some(p => p.$.key === "Label");
    const hasTranslations = systemProperties.some(p => p.$.key === "Text");
    const results = Array.of<string>();
    const propertyTypes = generateClientTypeProperties(properties, isNative, results, resolveProp);
    results.push(
        isNative
            ? generateNativeProps(widgetName, hasTranslations, propertyTypes)
            : generateWebProps(widgetName, isLabeled, hasTranslations, propertyTypes)
    );
    return results;
}

function generateWebProps(widgetName: string, isLabeled: boolean, hasTranslations: boolean, propertyTypes: string[]) {
    return templateInterface(
        `${widgetName}ContainerProps`,
        "name: string;",
        !isLabeled ? `class: string;` : "",
        !isLabeled ? `style?: CSSProperties;` : "",
        `tabIndex?: number;`,
        isLabeled ? `id: string;` : "",
        hasTranslations ? systemTextsProperty : "",
        ...propertyTypes
    );
}

function generateNativeProps(widgetName: string, hasTranslations: boolean, propertyTypes: string[]) {
    return templateInterface(
        `${widgetName}Props<Style>`,
        "name: string;",
        "style: Style[];",
        hasTranslations ? systemTextsProperty : "",
        ...propertyTypes
    );
}

function isEmbeddedOnChangeAction(propertyPath: string, properties: Property[]): boolean {
    return properties.some(prop => {
        if (prop.$.onChange === propertyPath) {
            return true;
        }
        if (prop.$.type === "object" && prop.properties && prop.properties.length > 0) {
            return prop.properties.some(prop =>
                isEmbeddedOnChangeAction(`../${propertyPath}`, extractProperties(prop))
            );
        }
        return false;
    });
}

function generateClientTypeProperties(
    properties: Property[],
    isNative: boolean,
    generatedTypes: string[],
    resolveProp: (key: string) => Property | undefined
): string[] {
    return properties
        .filter(prop => {
            if (prop.$.type === "action" && isEmbeddedOnChangeAction(prop.$.key, properties)) {
                return false;
            }
            if (prop.$.type === "datasource" && prop.$.isLinked) {
                return false;
            }
            return true;
        })
        .map(prop => {
            const optional = isOptionalProp(prop, resolveProp) ? "?" : "";
            const type = toClientPropType(prop, isNative, generatedTypes, resolveProp);
            return `${prop.$.key}${optional}: ${type};`;
        });
}

function isOptionalProp(prop: Property, resolveProp: (key: string) => Property | undefined) {
    switch (prop.$.type) {
        case "string":
        case "object":
            return false;
        case "action":
            return true;
        case "selection":
            return (
                (prop.selectionTypes?.flatMap(t => t.selectionType.map(t => t.$.name)) ?? []).includes("None") ||
                hasOptionalDataSource(prop, resolveProp)
            );
        default:
            return prop.$.required === "false" || hasOptionalDataSource(prop, resolveProp);
    }
}

export function hasOptionalDataSource(prop: Property, resolveProp: (key: string) => Property | undefined) {
    return prop.$.dataSource && resolveProp(prop.$.dataSource)?.$.required === "false";
}

function isLinkedToListDataSource(prop: Property, resolveProp: (key: string) => Property | undefined): boolean {
    return prop.$.dataSource != null && resolveProp(prop.$.dataSource)?.$.isList === "true";
}

function toActionVariablesOutputType(actionVariables?: ActionVariableTypes[]) {
    const types = actionVariables
        ?.flatMap(av => av.actionVariable)
        .map(avt => `${avt.$.key}: ${toOption(toAttributeClientType(avt.$.type))}`)
        .join("; ");

    return types ? `<{ ${types} }>` : "";
}

function toClientPropType(
    prop: Property,
    isNative: boolean,
    generatedTypes: string[],
    resolveProp: (key: string) => Property | undefined
) {
    switch (prop.$.type) {
        case "boolean":
            return "boolean";
        case "string":
            return "string";
        case "action":
            const variableTypes = toActionVariablesOutputType(prop.actionVariables);
            return (isLinkedToListDataSource(prop, resolveProp) ? "ListActionValue" : "ActionValue") + variableTypes;
        case "textTemplate":
            return isLinkedToListDataSource(prop, resolveProp) ? "ListExpressionValue<string>" : "DynamicValue<string>";
        case "integer":
            return "number";
        case "decimal":
            return "Big";
        case "icon":
            return isNative ? "DynamicValue<NativeIcon>" : "DynamicValue<WebIcon>";
        case "image":
            const imageType = isNative ? "NativeImage" : "WebImage";
            if (isLinkedToListDataSource(prop, resolveProp)) {
                return `ListImageValue<${imageType}>`;
            }
            return `${prop.$.allowUpload === "true" ? "EditableImageValue" : "DynamicValue"}<${imageType}>`;
        case "file":
            if (isLinkedToListDataSource(prop, resolveProp)) {
                return "ListFileValue";
            }
            return prop.$.allowUpload === "true" ? "EditableFileValue" : "DynamicValue<FileValue>";
        case "datasource":
            return prop.$.isList === "true" ? "ListValue" : "DynamicValue<ObjectItem>";
        case "attribute": {
            if (!prop.attributeTypes?.length) {
                throw new Error("[XML] Attribute property requires attributeTypes element");
            }
            const types = prop.attributeTypes
                .flatMap(ats => ats.attributeType)
                .map(at => toAttributeClientType(at.$.name));
            const unionType = toUniqueUnionType(types);
            const linkedToListDS = isLinkedToListDataSource(prop, resolveProp);

            if (prop.$.isMetaData === "true") {
                if (!prop.$.dataSource) {
                    throw new Error(
                        `[XML] Attribute property can only have isMetaData="true" when linked to a datasource`
                    );
                }
                return `AttributeMetaData<${unionType}>`;
            }

            if (!prop.associationTypes?.length) {
                return toAttributeOutputType("Reference", linkedToListDS, unionType);
            } else {
                const reftypes = prop.associationTypes
                    .flatMap(ats => ats.associationType)
                    .map(at => toAttributeOutputType(at.$.name, linkedToListDS, unionType));
                return toUniqueUnionType(reftypes);
            }
        }
        case "association": {
            if (!prop.associationTypes?.length) {
                throw new Error("[XML] Association property requires associationTypes element");
            }

            const linkedToListDS = isLinkedToListDataSource(prop, resolveProp);
            if (prop.$.isMetaData === "true") {
                if (!prop.$.dataSource) {
                    throw new Error(
                        `[XML] Association property can only have isMetaData="true" when linked to a datasource`
                    );
                }
                return "AssociationMetaData";
            }

            const types = prop.associationTypes
                .flatMap(ats => ats.associationType)
                .map(at => toAssociationOutputType(at.$.name, linkedToListDS));
            return toUniqueUnionType(types);
        }
        case "expression":
            if (!prop.returnType || prop.returnType.length === 0) {
                throw new Error("[XML] Expression property requires returnType element");
            }
            const type = toExpressionClientType(prop.returnType[0], resolveProp);
            return isLinkedToListDataSource(prop, resolveProp)
                ? `ListExpressionValue<${type}>`
                : `DynamicValue<${type}>`;
        case "enumeration":
            const typeName = capitalizeFirstLetter(prop.$.key) + "Enum";
            generatedTypes.push(generateEnum(typeName, prop));
            return typeName;
        case "object":
            if (!prop.properties?.length) {
                throw new Error("[XML] Object property requires properties element");
            }
            const childType = capitalizeFirstLetter(prop.$.key) + "Type";
            const childProperties = extractProperties(prop.properties[0]);

            const resolveChildProp = (key: string) =>
                key.startsWith("../") ? resolveProp(key.substring(3)) : childProperties.find(p => p.$.key === key);

            generatedTypes.push(
                templateInterface(
                    childType,
                    ...generateClientTypeProperties(childProperties, isNative, generatedTypes, resolveChildProp)
                )
            );
            return prop.$.isList === "true" ? `${childType}[]` : childType;
        case "widgets":
            return isLinkedToListDataSource(prop, resolveProp) ? "ListWidgetValue" : "ReactNode";
        case "selection":
            if (!prop.selectionTypes?.length) {
                throw new Error("[XML] Selection property requires selectionTypes element");
            }

            const selectionTypes = prop.selectionTypes.flatMap(s => s.selectionType).map(s => s.$.name);
            const clientTypes = selectionTypes.filter(s => s !== "None").map(toSelectionClientType);
            return toUniqueUnionType(clientTypes);
        default:
            return "any";
    }
}

function generateEnum(typeName: string, prop: Property) {
    if (!prop.enumerationValues?.length || !prop.enumerationValues[0].enumerationValue?.length) {
        throw new Error("[XML] Enumeration property requires enumerations element");
    }
    const members = prop.enumerationValues[0].enumerationValue.map(type => `"${type.$.key}"`);
    return `export type ${typeName} = ${members.join(" | ")};`;
}

export function toAttributeClientType(xmlType: string): string {
    switch (xmlType) {
        case "Boolean":
            return "boolean";
        case "DateTime":
            return "Date";
        case "AutoNumber":
        case "Decimal":
        case "Integer":
        case "Long":
            return "Big";
        case "HashString":
        case "String":
        case "Enum":
            return "string";
        default:
            return "any";
    }
}

export function toExpressionClientType(
    returnTypeProp: ReturnType,
    resolveProp: (key: string) => Property | undefined
): string {
    const { type, assignableTo } = returnTypeProp.$ ?? {};

    if ((type && assignableTo) || (!type && !assignableTo)) {
        throw new Error(
            "[XML] Invalid return type for expression property: either type or assignableTo must be specified."
        );
    }

    if (type) {
        return toAttributeClientType(type);
    }

    const resolvedProperty = resolveProp(assignableTo!);
    if (!resolvedProperty) {
        throw new Error(
            `[XML] Invalid return type for expression property: invalid property path '${assignableTo}' in assignableTo attribute.`
        );
    }

    if (resolvedProperty.$.type !== "attribute") {
        throw new Error(
            `[XML] Invalid return type for expression property: assignableTo property '${assignableTo}' must be of type Attribute.`
        );
    }

    const { attributeTypes } = resolvedProperty;
    if (!attributeTypes?.[0]?.attributeType) {
        throw new Error(
            `[XML] Invalid return type for expression property: assignableTo property '${assignableTo}' must have attribute types.`
        );
    }

    const allowedTypes = ["Boolean", "DateTime", "Enum", "Integer", "Long", "String", "Decimal"];
    const types = attributeTypes
        .map(ats => ats.attributeType)
        .reduce((a, i) => a.concat(i), [])
        .map(at => at.$.name);

    const unsupportedTypes = types.filter(t => !allowedTypes.includes(t));
    if (unsupportedTypes.length !== 0) {
        throw new Error(
            `[XML] Invalid return type for expression property: assignableTo property '${assignableTo}' has unsupported attribute type ${commasAnd(
                unsupportedTypes
            )}.`
        );
    }

    return toUniqueUnionType(types.map(toAttributeClientType));
}

export function toAssociationOutputType(xmlType: string, linkedToDataSource: boolean) {
    switch (xmlType) {
        case "Reference":
            return linkedToDataSource ? "ListReferenceValue" : "ReferenceValue";
        case "ReferenceSet":
            return linkedToDataSource ? "ListReferenceSetValue" : "ReferenceSetValue";
        default:
            return "any";
    }
}

export function toAttributeOutputType(xmlType: string, linkedToDataSource: boolean, unionAttributeType: string) {
    switch (xmlType) {
        case "Reference":
            return linkedToDataSource
                ? `ListAttributeValue<${unionAttributeType}>`
                : `EditableValue<${unionAttributeType}>`;
        case "ReferenceSet":
            return linkedToDataSource
                ? `ListAttributeListValue<${unionAttributeType}>`
                : `EditableListValue<${unionAttributeType}>`;
        default:
            return "any";
    }
}

function toSelectionClientType(xmlType: string) {
    switch (xmlType) {
        case "Single":
            return "SelectionSingleValue";
        case "Multi":
            return "SelectionMultiValue";
        default:
            return "any";
    }
}

function toOption(type: string) {
    return `Option<${type}>`;
}

export function toUniqueUnionType(types: string[]) {
    return types.length ? Array.from(new Set(types)).join(" | ") : "any";
}
