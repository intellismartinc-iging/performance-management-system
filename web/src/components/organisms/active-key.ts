"use client";

import { createContext } from "react";

/**
 * The key under the pointer, for the shape that draws a bar or a slice. A context, so the shape keeps
 * one identity: the chart library treats a new function as a new component and rebuilds the element.
 */
export const ActiveKeyContext = createContext<string | null>(null);
