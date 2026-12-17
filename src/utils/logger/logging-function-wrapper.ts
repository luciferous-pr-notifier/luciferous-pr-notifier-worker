import { getLogger, type Logger } from "@logtape/logtape";

export type PropsLoggingFunctionWrapper = {
  logger?: Logger;
  name: string;
  /** 開始/成功ログを出す (失敗ログは常に出す)。既定 false */
  trace?: boolean;
  /** 引数をログに含める。既定 false */
  withArgs?: boolean;
  /** 戻り値をログに含める。既定 false */
  withReturn?: boolean;
};

const resolvePropsLoggingFunctionWrapper = (
  props: PropsLoggingFunctionWrapper,
): Required<PropsLoggingFunctionWrapper> => ({
  logger: props.logger ?? getLogger(["app", "decorator"]),
  name: props.name,
  trace: props.trace ?? false,
  withArgs: props.withArgs ?? false,
  withReturn: props.withReturn ?? false,
});

function createHooks(props: PropsLoggingFunctionWrapper, isErrorLog: boolean) {
  const { logger, name, trace, withArgs, withReturn } = resolvePropsLoggingFunctionWrapper(props);
  return (args: unknown[]) => {
    const callId = crypto.randomUUID();
    const base = { functionName: name, callId };
    if (trace) {
      logger.debug(`function '${name}' start (${callId})`, {
        ...base,
        args: withArgs ? args : undefined,
      });
    }
    return {
      succeeded(ret: unknown) {
        if (trace) {
          logger.debug(`function '${name}' succeeded (${callId})`, {
            ...base,
            return: withReturn ? ret : undefined,
          });
        }
      },
      failed(error: unknown) {
        const method = isErrorLog ? "error" : "warning";
        // エラーメッセージではLogTapeのプレースホルダを使用してエラーメッセージをメッセージに埋め込んでいる
        logger[method](`function '${name}' failed (${callId}): {error}`, {
          ...base,
          args: withArgs ? args : undefined,
          error,
        });
      },
    };
  };
}

export function loggingSyncFunctionWrapper<Args extends unknown[], R>(
  func: (...args: Args) => R,
  props: PropsLoggingFunctionWrapper,
): (...args: Args) => R {
  const begin = createHooks(props, false);
  return (...args) => {
    const hook = begin(args);
    try {
      const ret = func(...args);
      hook.succeeded(ret);
      return ret;
    } catch (e) {
      hook.failed(e);
      throw e;
    }
  };
}

export function loggingAsyncFunctionWrapper<Args extends unknown[], R>(
  func: (...args: Args) => Promise<R>,
  props: PropsLoggingFunctionWrapper,
): (...args: Args) => Promise<R> {
  const begin = createHooks(props, false);
  return async (...args): Promise<R> => {
    const hook = begin(args);
    try {
      const ret = await func(...args);
      hook.succeeded(ret);
      return ret;
    } catch (e) {
      hook.failed(e);
      throw e;
    }
  };
}

export function loggingHandler<Args extends unknown[], R>(
  func: (...args: Args) => Promise<R>,
  props: PropsLoggingFunctionWrapper,
): (...args: Args) => Promise<R> {
  const begin = createHooks(props, true);
  return async (...args): Promise<R> => {
    const hook = begin(args);
    try {
      const ret = await func(...args);
      hook.succeeded(ret);
      return ret;
    } catch (e) {
      hook.failed(e);
      throw e;
    }
  };
}
