export type TypeQueueProcessor = {
  queue: string;
  processor: (batch: MessageBatch) => Promise<void>;
};

export type TypeMappingQueueProcessor = { [key: string]: (batch: MessageBatch) => Promise<void> };
