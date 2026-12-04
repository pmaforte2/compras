import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { expect } from 'chai';

export function contratosJson(swagger) {
  const ajv = new Ajv({ allErrors: true, strict: true });
  addFormats(ajv);
  ajv.addKeyword('example');

  function resolver(schema) {
    if (schema.$ref) return resolver(schema.$ref.slice(2).split('/').reduce((node, key) => node[key], swagger));
    const result = { ...schema };
    if (schema.allOf) result.allOf = schema.allOf.map(resolver);
    if (schema.items) result.items = resolver(schema.items);
    if (schema.properties) {
      result.properties = Object.fromEntries(
        Object.entries(schema.properties).map(([name, child]) => [name, resolver(child)]),
      );
    }
    return result;
  }

  return new Map(Object.entries(swagger.paths).flatMap(([path, operations]) =>
    Object.entries(operations).map(([method, operation]) => [
      method.toUpperCase() + ' ' + path,
      new Map(Object.entries(operation.responses).map(([status, response]) => [
        status,
        ajv.compile(resolver(response.content['application/json'].schema)),
      ])),
    ]),
  ));
}

export function validarSchema(validate, body) {
  const valid = validate(body);
  const errors = validate.errors?.map(({ instancePath, message }) => (instancePath || '$') + ' ' + message);
  expect(valid, errors?.join('\n')).to.be.true;
}
