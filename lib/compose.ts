function createPipeChain<T, P, R>(
  initialValue: T,
  __: (a: P) => R,
  /* eslint-disable-next-line  @typescript-eslint/no-explicit-any */
  pipeline: Array<(arg: any) => any> = []
) {
  return Object.freeze({
    /**
     * Agrega una función adicional al pipeline para que se ejecute después de la última función.
     *
     * @param nextFn - La función que se aplicará al resultado de la última función en el pipeline.
     * @returns Un nuevo objeto de `Pipe` con la función agregada.
     */
    and: <NR>(nextFn: (arg: R) => NR) => {
      pipeline = [...pipeline, nextFn];
      return createPipeChain(initialValue, nextFn, pipeline);
    },
    /**
     * Devuelve una función que aplica todas las funciones del pipeline sobre un valor dado.
     *
     * @returns La función resultante de la composición.
     */
    getPipeline() {
      return (x: T): R =>
        pipeline.reduce((y: unknown, currentFn) => currentFn(y as P), x) as R;
    },
    /**
     * Ejecuta el pipeline con un valor dado.
     *
     * @param arg - El valor sobre el que se ejecutará el pipeline.
     * @returns VAlor de retorno de la función.
     */
    execute: (arg: T): R => {
      return pipeline.reduce(
        (y: unknown, currentFn) => currentFn(y as P),
        arg
      ) as R;
    },
  });
}

/**
 * Crea un pipeline de funciones encadenadas para transformar un valor dado.
 *
 * @param firstFn - La primera función que transformará el valor.
 * @returns Un objeto de `Pipe` que permite agregar más funciones y ejecutar el pipeline.
 */
export const Pipe = <P, R>(firstFn: (arg: P) => R) => {
  const firstArgument = firstFn.arguments[0] as P;

  return createPipeChain(firstArgument, firstFn, [firstFn]);
};

function createComposeChain<X, J, P, R>(
   
  oneType: (b: J) => X,
  __: (a: P) => R,
  /* eslint-disable-next-line  @typescript-eslint/no-explicit-any */
  pipeline: Array<(arg: any) => any> = []
) {
  return Object.freeze({
    chain: <NR>(nextFn: (arg: NR) => J) => {
      pipeline = [...pipeline, nextFn];
      return createComposeChain(oneType, nextFn, pipeline);
    },

    getPipeline() {
      return (x: P): X =>
        pipeline.reduceRight(
          (y: unknown, currentFn) => currentFn(y as P),
          x
        ) as X;
    },

    execute: (x: P): X => {
      return pipeline.reduceRight(
        (y: unknown, currentFn) => currentFn(y as P),
        x
      ) as X;
    },
  });
}

export const Compose = <T, R>(firstFn: (arg: R) => T) => {
  return createComposeChain(firstFn, firstFn, [firstFn]);
};
