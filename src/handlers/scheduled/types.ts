export type TypeCronProcessor = {
  cron: string;
  processor: () => Promise<void>;
};

export type TypeMappingCronProcessor = { [key: string]: () => Promise<void> };
