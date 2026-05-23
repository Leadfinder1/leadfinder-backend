import { z } from "zod";
export const planSchema = z.enum(["FREE", "BASIC", "PRO", "MASTER", "PERSONALIZE"]);
