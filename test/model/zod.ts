import { TypeScriptToModel, ModelToZod3, ModelToZod4 } from '@sinclair/typebox-codegen'
import { Type } from '@sinclair/typebox'
import { Assert } from '../assert'
import { test } from 'node:test'

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------
function Generate3(code: string): string {
  return ModelToZod3.Generate(TypeScriptToModel.Generate(code))
}
function Generate4(code: string): string {
  return ModelToZod4.Generate(TypeScriptToModel.Generate(code))
}
function StrictModel() {
  const schema = Type.Object({ x: Type.Number() }, { additionalProperties: false, $id: 'T' })
  return { types: [schema] }
}

// ------------------------------------------------------------------
// Shared: Both v3 and v4 should produce the same output
// ------------------------------------------------------------------
test('Zod3:String', () => {
  const R = Generate3(`type T = string`)
  Assert.IsTrue(R.includes(`z.string()`))
})
test('Zod4:String', () => {
  const R = Generate4(`type T = string`)
  Assert.IsTrue(R.includes(`z.string()`))
})
test('Zod3:Number', () => {
  const R = Generate3(`type T = number`)
  Assert.IsTrue(R.includes(`z.number()`))
})
test('Zod4:Number', () => {
  const R = Generate4(`type T = number`)
  Assert.IsTrue(R.includes(`z.number()`))
})
test('Zod3:Boolean', () => {
  const R = Generate3(`type T = boolean`)
  Assert.IsTrue(R.includes(`z.boolean()`))
})
test('Zod4:Boolean', () => {
  const R = Generate4(`type T = boolean`)
  Assert.IsTrue(R.includes(`z.boolean()`))
})
test('Zod3:Array', () => {
  const R = Generate3(`type T = number[]`)
  Assert.IsTrue(R.includes(`z.array(z.number())`))
})
test('Zod4:Array', () => {
  const R = Generate4(`type T = number[]`)
  Assert.IsTrue(R.includes(`z.array(z.number())`))
})
test('Zod3:Tuple', () => {
  const R = Generate3(`type T = [number, string]`)
  Assert.IsTrue(R.includes(`z.tuple([z.number(), z.string()])`))
})
test('Zod4:Tuple', () => {
  const R = Generate4(`type T = [number, string]`)
  Assert.IsTrue(R.includes(`z.tuple([z.number(), z.string()])`))
})
test('Zod3:Union', () => {
  const R = Generate3(`type T = number | string`)
  Assert.IsTrue(R.includes(`z.union([z.number(), z.string()])`))
})
test('Zod4:Union', () => {
  const R = Generate4(`type T = number | string`)
  Assert.IsTrue(R.includes(`z.union([z.number(), z.string()])`))
})
test('Zod3:Literal', () => {
  const R = Generate3(`type T = 'hello'`)
  Assert.IsTrue(R.includes(`z.literal('hello')`))
})
test('Zod4:Literal', () => {
  const R = Generate4(`type T = 'hello'`)
  Assert.IsTrue(R.includes(`z.literal('hello')`))
})

// ------------------------------------------------------------------
// Divergent: .strict() vs z.strictObject()
// ------------------------------------------------------------------
test('Zod3:Object:Strict', () => {
  const R = ModelToZod3.Generate(StrictModel() as any)
  Assert.IsTrue(R.includes(`.object({`))
  Assert.IsTrue(R.includes(`.strict()`))
})
test('Zod4:Object:StrictObject', () => {
  const R = ModelToZod4.Generate(StrictModel() as any)
  Assert.IsTrue(R.includes(`z.strictObject(`))
  Assert.IsFalse(R.includes(`.strict()`))
})

// ------------------------------------------------------------------
// Divergent: z.record(type) vs z.record(z.string(), type)
// ------------------------------------------------------------------
test('Zod3:Record:String', () => {
  const R = Generate3(`type T = Record<string, number>`)
  Assert.IsTrue(R.includes(`z.record(z.number())`))
})
test('Zod4:Record:String', () => {
  const R = Generate4(`type T = Record<string, number>`)
  Assert.IsTrue(R.includes(`z.record(z.string(), z.number())`))
})

// ------------------------------------------------------------------
// Divergent: z.function().args().returns() vs z.function({ input, output })
// ------------------------------------------------------------------
test('Zod3:Function', () => {
  const R = Generate3(`type T = (a: number, b: string) => boolean`)
  Assert.IsTrue(R.includes(`z.function().args(z.number(), z.string()).returns(z.boolean())`))
})
test('Zod4:Function', () => {
  const R = Generate4(`type T = (a: number, b: string) => boolean`)
  Assert.IsTrue(R.includes(`z.function({`))
  Assert.IsTrue(R.includes(`input: z.tuple([z.number(), z.string()])`))
  Assert.IsTrue(R.includes(`output: z.boolean()`))
})

// ------------------------------------------------------------------
// Import statement
// ------------------------------------------------------------------
test('Zod3:Import', () => {
  const R = Generate3(`type T = string`)
  Assert.IsTrue(R.includes(`import { z } from 'zod'`))
})
test('Zod4:Import', () => {
  const R = Generate4(`type T = string`)
  Assert.IsTrue(R.includes(`import { z } from 'zod'`))
})
