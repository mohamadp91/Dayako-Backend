import type { FactoryProvider } from '@nestjs/common'

declare const tokenType: unique symbol
export type Token<T> = symbol & { readonly [tokenType]?: T }
export const createToken = <T>(name: string): Token<T> => Symbol(name) as Token<T>

type Tokens<TParams extends readonly unknown[]> = { [K in keyof TParams]: Token<TParams[K]> }

// biome-ignore lint/suspicious/noExplicitAny: a generic constructor constraint cannot be written without `any`
type Class<T> = new (...args: any[]) => T

export const provideClass = <TService, TClass extends Class<TService>>(
  token: Token<TService>,
  useClass: TClass,
  deps: Tokens<ConstructorParameters<TClass>>,
): FactoryProvider<TService> => ({
  provide: token,
  useFactory: (...args: unknown[]) =>
    new useClass(...(args as unknown as ConstructorParameters<TClass>)),
  inject: [...deps] as symbol[],
})
