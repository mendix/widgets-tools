export const linkedFileImageInput = `<?xml version="1.0" encoding="utf-8"?>
<widget id="mendix.mywidget.MyWidget" needsEntityContext="true" offlineCapable="true" pluginWidget="true"
        xmlns="http://www.mendix.com/widget/1.0/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.mendix.com/widget/1.0/ ../xsd/widget.xsd">
    <properties>
        <propertyGroup caption="General">
            <property key="listSource" type="datasource" isList="true">
                <caption>List data source</caption>
                <description />
            </property>
            <property key="singleSource" type="datasource" isList="false">
                <caption>Single object data source</caption>
                <description />
            </property>
            <property key="listFile" type="file" dataSource="listSource">
                <caption>List file</caption>
                <description />
            </property>
            <property key="listImage" type="image" dataSource="listSource">
                <caption>List image</caption>
                <description />
            </property>
            <property key="singleFile" type="file" dataSource="singleSource">
                <caption>Single file</caption>
                <description />
            </property>
            <property key="singleImage" type="image" dataSource="singleSource">
                <caption>Single image</caption>
                <description />
            </property>
            <property key="items" type="object" isList="true">
                <caption>Items</caption>
                <description />
                <properties>
                    <propertyGroup caption="Item">
                        <property key="nestedFile" type="file" dataSource="../listSource">
                            <caption>Nested file</caption>
                            <description />
                        </property>
                        <property key="nestedImage" type="image" dataSource="../listSource">
                            <caption>Nested image</caption>
                            <description />
                        </property>
                    </propertyGroup>
                </properties>
            </property>
        </propertyGroup>
        <propertyGroup caption="System Properties">
            <systemProperty key="Label"></systemProperty>
            <systemProperty key="TabIndex"></systemProperty>
        </propertyGroup>
    </properties>
</widget>`;

export const linkedFileImageInputNative = `<?xml version="1.0" encoding="utf-8"?>
<widget id="mendix.mywidget.MyWidget" needsEntityContext="true" offlineCapable="true" pluginWidget="true" supportedPlatform="Native"
        xmlns="http://www.mendix.com/widget/1.0/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.mendix.com/widget/1.0/ ../xsd/widget.xsd">
    <properties>
        <propertyGroup caption="General">
            <property key="listSource" type="datasource" isList="true">
                <caption>List data source</caption>
                <description />
            </property>
            <property key="singleSource" type="datasource" isList="false">
                <caption>Single object data source</caption>
                <description />
            </property>
            <property key="listFile" type="file" dataSource="listSource">
                <caption>List file</caption>
                <description />
            </property>
            <property key="listImage" type="image" dataSource="listSource">
                <caption>List image</caption>
                <description />
            </property>
            <property key="singleFile" type="file" dataSource="singleSource">
                <caption>Single file</caption>
                <description />
            </property>
            <property key="singleImage" type="image" dataSource="singleSource">
                <caption>Single image</caption>
                <description />
            </property>
            <property key="items" type="object" isList="true">
                <caption>Items</caption>
                <description />
                <properties>
                    <propertyGroup caption="Item">
                        <property key="nestedFile" type="file" dataSource="../listSource">
                            <caption>Nested file</caption>
                            <description />
                        </property>
                        <property key="nestedImage" type="image" dataSource="../listSource">
                            <caption>Nested image</caption>
                            <description />
                        </property>
                    </propertyGroup>
                </properties>
            </property>
        </propertyGroup>
    </properties>
</widget>`;
