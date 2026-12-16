import * as z from "zod";
import { anthropic } from "@ai-sdk/anthropic";
import { generateObject } from "ai";
import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma";

export async function POST(req: Request) {
  const { question } = await req.json();
  const { object } = await generateObject({
    model: anthropic("claude-haiku-4-5"),
    prompt: question,
    system:
      "You extract search filters from questions about a school device inventory. Extract any device model, location, or year constraints mentioned — regardless of whether the question asks to list, count, or describe devices.",
    schema,
  });
  const matches = await prisma.device.findMany({
    where: {
      ...(object.model && {
        model: {
          contains: object.model,
          mode: "insensitive",
        },
      }),

      ...(object.location && {
        location: {
          contains: object.location,
          mode: "insensitive",
        },
      }),

      ...(object.yearMin !== null || object.yearMax !== null
        ? {
            purchaseYear: {
              ...(object.yearMin !== null && {
                gte: object.yearMin,
              }),
              ...(object.yearMax !== null && {
                lte: object.yearMax,
              }),
            },
          }
        : {}),
    },
  });
  return NextResponse.json(matches);
}
const schema = z.object({
  location: z.string().nullable(),
  model: z.string().nullable(),
  yearMin: z.number().nullable(),
  yearMax: z.number().nullable(),
});
