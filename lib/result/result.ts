export interface ErrorResult {
  kind: string;
}

export interface Result<A, E extends ErrorResult> {
  isOk(): boolean;
  isError(): boolean;
  value(): A | E;
  getOrElse(arg: A): A;
  getOrThrow(errorMessage: string): A;
  match: <B>(match: {
    ifOk: (value: A) => B;
    ifError: (descriptiveError: E) => B;
  }) => B;
  map: <B>(fn: (value: A) => B) => Result<B, E>;
  mapError: <F extends ErrorResult>(fn: (error: E) => F) => Result<A, F>;
  toPromise: () => Promise<A>;
}

interface ResultOk<A> extends Result<A, never> {
  isOk(): true;
  isError(): false;
}

function ok<T>(newValue: T): ResultOk<T> {
  return {
    isOk: () => true,
    isError: () => false,
    value: () => newValue,
    getOrElse: () => newValue,
    getOrThrow: () => newValue,
    match({ ifOk }) {
      return ifOk(newValue);
    },
    map(fn) {
      return ok(fn(newValue));
    },
    mapError() {
      return ok(newValue);
    },
    toPromise() {
      return Promise.resolve(newValue);
    },
  } satisfies Result<T, never>;
}

interface ResultError<E extends ErrorResult> extends Result<never, E> {
  isOk(): false;
  isError(): true;
}

function errResult<E extends ErrorResult>(descriptiveError: E): ResultError<E> {
  return {
    isError: () => true,
    isOk: () => false,
    value: () => descriptiveError,
    getOrElse: (defaultValue) => defaultValue,
    getOrThrow(errorMessage) {
      throw Error(
        errorMessage
          ? errorMessage
          : "An error has ocurred: " + descriptiveError
      );
    },
    match({ ifError }) {
      return ifError(descriptiveError);
    },
    map: () => errResult(descriptiveError),
    mapError<F extends ErrorResult>(fn: (error: E) => F) {
      return errResult(fn(descriptiveError));
    },
    toPromise() {
      return Promise.reject(descriptiveError);
    },
  } satisfies Result<never, E>;
}

export const Result = Object.freeze({
  Ok: <T>(newValue: T) => ok(newValue),
  Error: <E extends ErrorResult>(descriptiveError: E) =>
    errResult(descriptiveError),
});
