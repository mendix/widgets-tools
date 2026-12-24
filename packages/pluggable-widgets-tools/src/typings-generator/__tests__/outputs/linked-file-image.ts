export const linkedFileImageWebOutput = `/**
 * This file was generated from MyWidget.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { DynamicValue, FileValue, ListFileValue, ListImageValue, ListValue, ObjectItem, WebImage } from "mendix";

export interface ItemsType {
    nestedFile: ListFileValue;
    nestedImage: ListImageValue<WebImage>;
}

export interface ItemsPreviewType {
    nestedFile: string;
    nestedImage: { type: "static"; imageUrl: string; } | { type: "dynamic"; entity: string; } | null;
}

export interface MyWidgetContainerProps {
    name: string;
    tabIndex?: number;
    id: string;
    listSource: ListValue;
    singleSource: DynamicValue<ObjectItem>;
    listFile: ListFileValue;
    listImage: ListImageValue<WebImage>;
    singleFile: DynamicValue<FileValue>;
    singleImage: DynamicValue<WebImage>;
    items: ItemsType[];
}

export interface MyWidgetPreviewProps {
    readOnly: boolean;
    renderMode: "design" | "xray" | "structure";
    translate: (text: string) => string;
    listSource: {} | { caption: string } | { type: string } | null;
    singleSource: {} | { caption: string } | { type: string } | null;
    listFile: string;
    listImage: { type: "static"; imageUrl: string; } | { type: "dynamic"; entity: string; } | null;
    singleFile: string;
    singleImage: { type: "static"; imageUrl: string; } | { type: "dynamic"; entity: string; } | null;
    items: ItemsPreviewType[];
}
`;

export const linkedFileImageNativeOutput = `export interface ItemsType {
    nestedFile: ListFileValue;
    nestedImage: ListImageValue<NativeImage>;
}

export interface MyWidgetProps<Style> {
    name: string;
    style: Style[];
    listSource: ListValue;
    singleSource: DynamicValue<ObjectItem>;
    listFile: ListFileValue;
    listImage: ListImageValue<NativeImage>;
    singleFile: DynamicValue<FileValue>;
    singleImage: DynamicValue<NativeImage>;
    items: ItemsType[];
}`;
