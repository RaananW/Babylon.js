import { MakeModularTool } from "shared-ui-components/modularTool/modularTool";

import { MockDocumentServiceDefinition, MockEditorServiceDefinition, MockRunServiceDefinition } from "./mocks/mockServices";
import { ResolverServiceDefinition } from "./resolve/resolverService";
import { WelcomeServiceDefinition } from "./shell/welcomeService";

// Each stream replaces its mock here with the real service when it lands.
MakeModularTool({
    namespace: "Playground",
    containerElement: document.getElementById("root")!,
    serviceDefinitions: [MockDocumentServiceDefinition, MockEditorServiceDefinition, ResolverServiceDefinition, MockRunServiceDefinition, WelcomeServiceDefinition],
    toolbarMode: "compact",
    showThemeSelector: true,
});
