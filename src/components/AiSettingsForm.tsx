"use client";

import { useActionState } from "react";
import { updateAiSettings, type AiSettingsState } from "@/app/actions";
import type { AiStatus } from "@/lib/ai";
import type { ModelOption } from "@/lib/openrouter";
import { useT } from "./LangProvider";

interface Props {
  status: AiStatus;
  models: ModelOption[];
  live: boolean;
  recommended: string[];
}

export default function AiSettingsForm({ status, models, live, recommended }: Props) {
  const [state, action, pending] = useActionState<AiSettingsState, FormData>(updateAiSettings, {});
  const { t } = useT();

  const usesOpenRouter = status.provider !== "anthropic";
  const byId = new Map(models.map((m) => [m.id, m]));
  const top = recommended.map((id) => byId.get(id)).filter((m): m is ModelOption => Boolean(m));
  const vendors = new Map<string, ModelOption[]>();
  for (const m of models) {
    const vendor = m.id.split("/")[0];
    vendors.set(vendor, [...(vendors.get(vendor) ?? []), m]);
  }
  const currentMissing = usesOpenRouter && !byId.has(status.model);
  const option = (m: ModelOption) => (
    <option key={m.id} value={m.id}>
      {m.name} — {m.price}
    </option>
  );

  return (
    <form action={action} className="stack">
      <div className="row small">
        <span className="muted">{t("ai.status")}</span>
        {status.provider === "openrouter" && <span className="badge ok">OpenRouter · {status.model}</span>}
        {status.provider === "anthropic" && <span className="badge ok">Anthropic API · {status.model}</span>}
        {status.provider === null && <span className="badge bad">{t("ai.noKey")}</span>}
        {status.keyHint && (
          <span className="muted">
            Key: <code>{status.keyHint}</code> ({status.keySource === "app" ? t("ai.keyInApp") : t("ai.keyInEnv")})
          </span>
        )}
      </div>

      <div className="form-grid">
        <label>
          {t("ai.keyLabel")}
          <input
            type="password"
            name="api_key"
            autoComplete="off"
            spellCheck={false}
            placeholder={status.keyHint ? t("ai.keyKeep") : "sk-or-v1-…"}
          />
        </label>
        <label>
          {t("ai.model")}
          <select name="model" defaultValue={usesOpenRouter ? status.model : top[0]?.id} key={status.model}>
            {currentMissing && (
              <option value={status.model}>
                {status.model} {t("ai.current")}
              </option>
            )}
            {top.length > 0 && <optgroup label={t("ai.recommended")}>{top.map(option)}</optgroup>}
            {[...vendors.entries()]
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([vendor, list]) => (
                <optgroup key={vendor} label={vendor}>
                  {list.map(option)}
                </optgroup>
              ))}
          </select>
        </label>
      </div>

      {state.message && <div className={state.ok ? "ok-box small" : "error-box small"}>{state.message}</div>}

      <div className="row">
        <button className="primary" name="intent" value="save" disabled={pending}>
          {pending ? "…" : t("common.save")}
        </button>
        <button name="intent" value="test" disabled={pending || !status.keyHint}>
          {t("ai.test")}
        </button>
        {status.keySource === "app" && (
          <button
            className="ghost"
            name="intent"
            value="remove"
            disabled={pending}
            onClick={(e) => {
              if (!confirm(t("ai.confirmRemove"))) e.preventDefault();
            }}
          >
            {t("ai.remove")}
          </button>
        )}
      </div>

      <p className="small muted">
        {t("ai.hint")} {live ? t("ai.modelsLive", { n: models.length }) : t("ai.modelsFallback")} {t("ai.modelTip")}
      </p>
    </form>
  );
}
