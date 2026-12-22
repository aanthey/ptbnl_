import { Router } from "express";
import { z } from "zod";
import { Constants, type TablesInsert, type TablesUpdate } from "./database.types.js";
import { requireUser } from "./supabase.js";
import { matchesMlbPlayer } from "./lib/mlb.js";

const router = Router();
router.use(requireUser);
const statusSchema = z.enum(Constants.public.Enums.trade_target_status);
const requiredText = z.string().trim().min(1);
const listSchema = z.strictObject({
  team: requiredText.optional(),
  position: requiredText.optional(),
  status: statusSchema.optional(),
  sort: z.enum(["priority", "newest"]).default("priority"),
});
const createSchema = z.strictObject({
  player_name: requiredText,
  current_team: requiredText,
  position: requiredText,
  mlb_player_id: z.int32().positive(),
  notes: z.string().nullable().optional(),
  priority: z.int().min(1).max(5).optional(),
  status: statusSchema.optional(),
});
const updateSchema = createSchema.omit({ player_name: true, mlb_player_id: true })
  .partial().refine((body) => Object.keys(body).length > 0);

router.param("id", (_req, _res, next, id) => {
  if (!z.guid().safeParse(id).success) return next({ status: 400 });
  next();
});

router.get("/", async (req, res, next) => {
  const filters = listSchema.safeParse(req.query);
  if (!filters.success) {
    return next({ status: 400, publicMessage: "Invalid trade target filter or sort value." });
  }
  const { team, position, status, sort } = filters.data;

  let query = res.locals.db.from("trade_targets").select("*")
    .eq("user_id", res.locals.userId);
  if (team) query = query.eq("current_team", team);
  if (position) query = query.eq("position", position);
  if (status) query = query.eq("status", status);

  if (sort === "newest") {
    query = query.order("created_at", { ascending: false });
  } else {
    query = query.order("priority");
  }
  const { data, error } = await query.order("player_name").order("id");
  if (error) throw error;
  res.json(data);
});

router.get("/:id", async (req, res, next) => {
  const { data, error } = await res.locals.db
    .from("trade_targets")
    .select("*")
    .eq("user_id", res.locals.userId)
    .eq("id", req.params.id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return next({ status: 404 });
  res.json(data);
});

router.post("/", async (req, res, next) => {
  const result = createSchema.safeParse(req.body);
  if (!result.success) return next({ status: 400 });

  const target: TablesInsert<"trade_targets"> = result.data;
  try {
    if (!await matchesMlbPlayer(result.data.mlb_player_id, result.data.player_name)) {
      return next({ status: 400, publicMessage: "Select a verified MLB player." });
    }
  } catch {
    return next({ status: 502, publicMessage: "MLB player verification is unavailable." });
  }
  const { data, error } = await res.locals.db
    .from("trade_targets")
    .insert(target)
    .select()
    .single();
  if (error) throw error;
  res.status(201).json(data);
});

router.patch("/:id", async (req, res, next) => {
  const result = updateSchema.safeParse(req.body);
  if (!result.success) return next({ status: 400 });

  const changes: TablesUpdate<"trade_targets"> = result.data;
  const { data, error } = await res.locals.db
    .from("trade_targets")
    .update(changes)
    .eq("user_id", res.locals.userId)
    .eq("id", req.params.id)
    .select()
    .maybeSingle();
  if (error) throw error;
  if (!data) return next({ status: 404 });
  res.json(data);
});

router.delete("/:id", async (req, res, next) => {
  const { data, error } = await res.locals.db
    .from("trade_targets")
    .delete()
    .eq("user_id", res.locals.userId)
    .eq("id", req.params.id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!data) return next({ status: 404 });
  res.json(data);
});

export default router;
