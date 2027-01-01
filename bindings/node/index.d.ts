type NodeType = {
  type: string;
  named: boolean;
};

type NodeInfo = {
  type: string;
  named: boolean;
  fields?: Record<string, { multiple: boolean; required: boolean; types: NodeInfo[] }>;
  children?: { multiple: boolean; required: boolean; types: NodeInfo[] };
};

type Language = {
  name: string;
  language: unknown;
  nodeTypeInfo?: NodeInfo[];
};

type SelagraphNodeBinding = Language & {
  selagraphModel: Language & { nodeTypeInfo?: NodeInfo[] };
};

declare const language: SelagraphNodeBinding;
export = language;
