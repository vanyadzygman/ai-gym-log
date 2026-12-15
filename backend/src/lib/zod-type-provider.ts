import type { FastifySchemaCompiler, FastifyTypeProvider } from 'fastify';
import type { FastifySerializerCompiler } from 'fastify/types/schema';
import type { z, ZodType } from 'zod';

/** Lets Fastify infer request and response types from Zod schemas. */
export interface ZodTypeProvider extends FastifyTypeProvider {
  validator: this['schema'] extends ZodType ? z.output<this['schema']> : unknown;
  serializer: this['schema'] extends ZodType ? z.input<this['schema']> : unknown;
}

export const validatorCompiler: FastifySchemaCompiler<ZodType> = ({ schema }) => {
  return (data) => {
    const result = schema.safeParse(data);
    return result.success ? { value: result.data } : { error: result.error };
  };
};

/** Parsing the response drops fields that are not in the schema, so nothing private leaks out. */
export const serializerCompiler: FastifySerializerCompiler<ZodType> = ({ schema }) => {
  return (data) => JSON.stringify(schema.parse(data));
};
