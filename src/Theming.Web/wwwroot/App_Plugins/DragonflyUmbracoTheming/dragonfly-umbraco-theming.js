import { UMB_AUTH_CONTEXT as ge } from "@umbraco-cms/backoffice/auth";
import { LitElement as Q, html as k, css as X, property as K, state as z, customElement as Y } from "@umbraco-cms/backoffice/external/lit";
import { UmbElementMixin as Z } from "@umbraco-cms/backoffice/element-api";
import { UmbChangeEvent as ee } from "@umbraco-cms/backoffice/event";
import { umbHttpClient as be } from "@umbraco-cms/backoffice/http-client";
const ve = [
  {
    name: "Dragonfly Umbraco 10 Theming Entrypoint",
    alias: "DragonflyUmbracoTheming.Entrypoint",
    type: "backofficeEntryPoint",
    js: () => Promise.resolve().then(() => We)
  }
], we = [
  {
    type: "propertyEditorUi",
    alias: "DragonflyUmbracoTheming.PropertyEditorUi.ThemePicker",
    name: "Dragonfly Theme Picker",
    element: () => Promise.resolve().then(() => Fe),
    elementName: "dragonfly-theme-picker",
    meta: {
      label: "Dragonfly Theme Picker",
      icon: "icon-brush",
      group: "common",
      propertyEditorSchemaAlias: "Umbraco.Plain.String"
    }
  },
  {
    type: "propertyEditorUi",
    alias: "DragonflyUmbracoTheming.PropertyEditorUi.CssOverridePicker",
    name: "Dragonfly CSS Override Picker",
    element: () => Promise.resolve().then(() => Ze),
    elementName: "dragonfly-css-override-picker",
    meta: {
      label: "Dragonfly CSS Override Picker",
      icon: "icon-css",
      group: "common",
      propertyEditorSchemaAlias: "Umbraco.Plain.String"
    }
  }
], nt = [
  ...ve,
  ...we
], _e = (t) => ({
  ...t,
  ...be.getConfig()
}), Se = {
  bodySerializer: (t) => JSON.stringify(t, (e, r) => typeof r == "bigint" ? r.toString() : r)
};
function Ee({
  onRequest: t,
  onSseError: e,
  onSseEvent: r,
  responseTransformer: a,
  responseValidator: s,
  sseDefaultRetryDelay: c,
  sseMaxRetryAttempts: n,
  sseMaxRetryDelay: o,
  sseSleepFn: i,
  url: g,
  ...d
}) {
  let l;
  const v = i ?? ((u) => new Promise((h) => setTimeout(h, u)));
  return { stream: async function* () {
    let u = c ?? 3e3, h = 0;
    const b = d.signal ?? new AbortController().signal;
    for (; !b.aborted; ) {
      h++;
      const P = d.headers instanceof Headers ? d.headers : new Headers(d.headers);
      l !== void 0 && P.set("Last-Event-ID", l);
      try {
        const S = {
          redirect: "follow",
          ...d,
          body: d.serializedBody,
          headers: P,
          signal: b
        };
        let O = new Request(g, S);
        t && (O = await t(g, S));
        const p = await (d.fetch ?? globalThis.fetch)(O);
        if (!p.ok) throw new Error(`SSE failed: ${p.status} ${p.statusText}`);
        if (!p.body) throw new Error("No body in SSE response");
        const w = p.body.pipeThrough(new TextDecoderStream()).getReader();
        let m = "";
        const B = () => {
          try {
            w.cancel();
          } catch {
          }
        };
        b.addEventListener("abort", B);
        try {
          for (; ; ) {
            const { done: he, value: pe } = await w.read();
            if (he) break;
            m += pe, m = m.replace(/\r\n?/g, `
`);
            const R = m.split(`

`);
            m = R.pop() ?? "";
            for (const me of R) {
              const ye = me.split(`
`), x = [];
              let W;
              for (const _ of ye)
                if (_.startsWith("data:"))
                  x.push(_.replace(/^data:\s*/, ""));
                else if (_.startsWith("event:"))
                  W = _.replace(/^event:\s*/, "");
                else if (_.startsWith("id:"))
                  l = _.replace(/^id:\s*/, "");
                else if (_.startsWith("retry:")) {
                  const M = Number.parseInt(_.replace(/^retry:\s*/, ""), 10);
                  Number.isNaN(M) || (u = M);
                }
              let T, H = !1;
              if (x.length) {
                const _ = x.join(`
`);
                try {
                  T = JSON.parse(_), H = !0;
                } catch {
                  T = _;
                }
              }
              H && (s && await s(T), a && (T = await a(T))), r?.({
                data: T,
                event: W,
                id: l,
                retry: u
              }), x.length && (yield T);
            }
          }
        } finally {
          b.removeEventListener("abort", B), w.releaseLock();
        }
        break;
      } catch (S) {
        if (e?.(S), n !== void 0 && h >= n)
          break;
        const O = Math.min(u * 2 ** (h - 1), o ?? 3e4);
        await v(O);
      }
    }
  }() };
}
const Ce = (t) => {
  switch (t) {
    case "label":
      return ".";
    case "matrix":
      return ";";
    case "simple":
      return ",";
    default:
      return "&";
  }
}, Oe = (t) => {
  switch (t) {
    case "form":
      return ",";
    case "pipeDelimited":
      return "|";
    case "spaceDelimited":
      return "%20";
    default:
      return ",";
  }
}, Te = (t) => {
  switch (t) {
    case "label":
      return ".";
    case "matrix":
      return ";";
    case "simple":
      return ",";
    default:
      return "&";
  }
}, te = ({
  allowReserved: t,
  explode: e,
  name: r,
  style: a,
  value: s
}) => {
  if (!e) {
    const o = (t ? s : s.map((i) => encodeURIComponent(i))).join(Oe(a));
    switch (a) {
      case "label":
        return `.${o}`;
      case "matrix":
        return `;${r}=${o}`;
      case "simple":
        return o;
      default:
        return `${r}=${o}`;
    }
  }
  const c = Ce(a), n = s.map((o) => a === "label" || a === "simple" ? t ? o : encodeURIComponent(o) : D({
    allowReserved: t,
    name: r,
    value: o
  })).join(c);
  return a === "label" || a === "matrix" ? c + n : n;
}, D = ({
  allowReserved: t,
  name: e,
  value: r
}) => {
  if (r == null)
    return "";
  if (typeof r == "object")
    throw new Error(
      "Deeply-nested arrays/objects aren’t supported. Provide your own `querySerializer()` to handle these."
    );
  return `${e}=${t ? r : encodeURIComponent(r)}`;
}, re = ({
  allowReserved: t,
  explode: e,
  name: r,
  style: a,
  value: s,
  valueOnly: c
}) => {
  if (s instanceof Date)
    return c ? s.toISOString() : `${r}=${s.toISOString()}`;
  if (a !== "deepObject" && !e) {
    let i = [];
    Object.entries(s).forEach(([d, l]) => {
      i = [...i, d, t ? l : encodeURIComponent(l)];
    });
    const g = i.join(",");
    switch (a) {
      case "form":
        return `${r}=${g}`;
      case "label":
        return `.${g}`;
      case "matrix":
        return `;${r}=${g}`;
      default:
        return g;
    }
  }
  const n = Te(a), o = Object.entries(s).map(
    ([i, g]) => D({
      allowReserved: t,
      name: a === "deepObject" ? `${r}[${i}]` : i,
      value: g
    })
  ).join(n);
  return a === "label" || a === "matrix" ? n + o : o;
}, ke = /\{[^{}]+\}/g, Pe = ({ path: t, url: e }) => {
  let r = e;
  const a = e.match(ke);
  if (a)
    for (const s of a) {
      let c = !1, n = s.substring(1, s.length - 1), o = "simple";
      n.endsWith("*") && (c = !0, n = n.substring(0, n.length - 1)), n.startsWith(".") ? (n = n.substring(1), o = "label") : n.startsWith(";") && (n = n.substring(1), o = "matrix");
      const i = t[n];
      if (i == null)
        continue;
      if (Array.isArray(i)) {
        r = r.replace(s, te({ explode: c, name: n, style: o, value: i }));
        continue;
      }
      if (typeof i == "object") {
        r = r.replace(
          s,
          re({
            explode: c,
            name: n,
            style: o,
            value: i,
            valueOnly: !0
          })
        );
        continue;
      }
      if (o === "matrix") {
        r = r.replace(
          s,
          `;${D({
            name: n,
            value: i
          })}`
        );
        continue;
      }
      const g = encodeURIComponent(
        o === "label" ? `.${i}` : i
      );
      r = r.replace(s, g);
    }
  return r;
}, xe = ({
  baseUrl: t,
  path: e,
  query: r,
  querySerializer: a,
  url: s
}) => {
  const c = s.startsWith("/") ? s : `/${s}`;
  let n = (t ?? "") + c;
  e && (n = Pe({ path: e, url: n }));
  let o = r ? a(r) : "";
  return o.startsWith("?") && (o = o.substring(1)), o && (n += `?${o}`), n;
};
function L(t) {
  const e = t.body !== void 0;
  if (e && t.bodySerializer)
    return "serializedBody" in t ? t.serializedBody !== void 0 && t.serializedBody !== "" ? t.serializedBody : null : t.body !== "" ? t.body : null;
  if (e)
    return t.body;
}
const je = async (t, e) => {
  const r = typeof e == "function" ? await e(t) : e;
  if (r)
    return t.scheme === "bearer" ? `Bearer ${r}` : t.scheme === "basic" ? `Basic ${btoa(r)}` : r;
}, se = ({
  parameters: t = {},
  ...e
} = {}) => (a) => {
  const s = [];
  if (a && typeof a == "object")
    for (const c in a) {
      const n = a[c];
      if (n == null)
        continue;
      const o = t[c] || e;
      if (Array.isArray(n)) {
        const i = te({
          allowReserved: o.allowReserved,
          explode: !0,
          name: c,
          style: "form",
          value: n,
          ...o.array
        });
        i && s.push(i);
      } else if (typeof n == "object") {
        const i = re({
          allowReserved: o.allowReserved,
          explode: !0,
          name: c,
          style: "deepObject",
          value: n,
          ...o.object
        });
        i && s.push(i);
      } else {
        const i = D({
          allowReserved: o.allowReserved,
          name: c,
          value: n
        });
        i && s.push(i);
      }
    }
  return s.join("&");
}, $e = (t) => {
  if (!t)
    return "stream";
  const e = t.split(";")[0]?.trim();
  if (e) {
    if (e.startsWith("application/json") || e.endsWith("+json"))
      return "json";
    if (e === "multipart/form-data")
      return "formData";
    if (["application/", "audio/", "image/", "video/"].some((r) => e.startsWith(r)))
      return "blob";
    if (e.startsWith("text/"))
      return "text";
  }
}, ze = (t, e) => e ? !!(t.headers.has(e) || t.query?.[e] || t.headers.get("Cookie")?.includes(`${e}=`)) : !1;
async function De(t) {
  for (const e of t.security ?? []) {
    if (ze(t, e.name))
      continue;
    const r = await je(e, t.auth);
    if (!r)
      continue;
    const a = e.name ?? "Authorization";
    switch (e.in) {
      case "query":
        t.query || (t.query = {}), t.query[a] = r;
        break;
      case "cookie":
        t.headers.append("Cookie", `${a}=${r}`);
        break;
      default:
        t.headers.set(a, r);
        break;
    }
  }
}
const V = (t) => xe({
  baseUrl: t.baseUrl,
  path: t.path,
  query: t.query,
  querySerializer: typeof t.querySerializer == "function" ? t.querySerializer : se(t.querySerializer),
  url: t.url
}), J = (t, e) => {
  const r = { ...t, ...e };
  return r.baseUrl?.endsWith("/") && (r.baseUrl = r.baseUrl.substring(0, r.baseUrl.length - 1)), r.headers = ae(t.headers, e.headers), r;
}, Ue = (t) => {
  const e = [];
  return t.forEach((r, a) => {
    e.push([a, r]);
  }), e;
}, ae = (...t) => {
  const e = new Headers();
  for (const r of t) {
    if (!r)
      continue;
    const a = r instanceof Headers ? Ue(r) : Object.entries(r);
    for (const [s, c] of a)
      if (c === null)
        e.delete(s);
      else if (Array.isArray(c))
        for (const n of c)
          e.append(s, n);
      else c !== void 0 && e.set(
        s,
        typeof c == "object" ? JSON.stringify(c) : c
      );
  }
  return e;
};
class I {
  constructor() {
    this.fns = [];
  }
  clear() {
    this.fns = [];
  }
  eject(e) {
    const r = this.getInterceptorIndex(e);
    this.fns[r] && (this.fns[r] = null);
  }
  exists(e) {
    const r = this.getInterceptorIndex(e);
    return !!this.fns[r];
  }
  getInterceptorIndex(e) {
    return typeof e == "number" ? this.fns[e] ? e : -1 : this.fns.indexOf(e);
  }
  update(e, r) {
    const a = this.getInterceptorIndex(e);
    return this.fns[a] ? (this.fns[a] = r, e) : !1;
  }
  use(e) {
    return this.fns.push(e), this.fns.length - 1;
  }
}
const Ae = () => ({
  error: new I(),
  request: new I(),
  response: new I()
}), qe = se({
  allowReserved: !1,
  array: {
    explode: !0,
    style: "form"
  },
  object: {
    explode: !0,
    style: "deepObject"
  }
}), Ie = {
  "Content-Type": "application/json"
}, ne = (t = {}) => ({
  ...Se,
  headers: Ie,
  parseAs: "auto",
  querySerializer: qe,
  ...t
}), Ne = (t = {}) => {
  let e = J(ne(), t);
  const r = () => ({ ...e }), a = (d) => (e = J(e, d), r()), s = Ae(), c = async (d) => {
    const l = {
      ...e,
      ...d,
      fetch: d.fetch ?? e.fetch ?? globalThis.fetch,
      headers: ae(e.headers, d.headers),
      serializedBody: void 0
    };
    l.security && await De(l), l.requestValidator && await l.requestValidator(l), l.body !== void 0 && l.bodySerializer && (l.serializedBody = l.bodySerializer(l.body)), (l.body === void 0 || l.serializedBody === "") && l.headers.delete("Content-Type");
    const v = l, y = V(v);
    return { opts: v, url: y };
  }, n = async (d) => {
    const l = d.throwOnError ?? e.throwOnError, v = d.responseStyle ?? e.responseStyle;
    let y, f;
    try {
      const { opts: u, url: h } = await c(d), b = {
        redirect: "follow",
        ...u,
        body: L(u)
      };
      y = new Request(h, b);
      for (const p of s.request.fns)
        p && (y = await p(y, u));
      const P = u.fetch;
      f = await P(y);
      for (const p of s.response.fns)
        p && (f = await p(f, y, u));
      const S = {
        request: y,
        response: f
      };
      if (f.ok) {
        const p = (u.parseAs === "auto" ? $e(f.headers.get("Content-Type")) : u.parseAs) ?? "json";
        if (f.status === 204 || f.headers.get("Content-Length") === "0") {
          let m;
          switch (p) {
            case "arrayBuffer":
            case "blob":
            case "text":
              m = await f[p]();
              break;
            case "formData":
              m = new FormData();
              break;
            case "stream":
              m = f.body;
              break;
            default:
              m = {};
              break;
          }
          return u.responseStyle === "data" ? m : {
            data: m,
            ...S
          };
        }
        let w;
        switch (p) {
          case "arrayBuffer":
          case "blob":
          case "formData":
          case "text":
            w = await f[p]();
            break;
          case "json": {
            const m = await f.text();
            w = m ? JSON.parse(m) : {};
            break;
          }
          case "stream":
            return u.responseStyle === "data" ? f.body : {
              data: f.body,
              ...S
            };
        }
        return p === "json" && (u.responseValidator && await u.responseValidator(w), u.responseTransformer && (w = await u.responseTransformer(w))), u.responseStyle === "data" ? w : {
          data: w,
          ...S
        };
      }
      const O = await f.text();
      let q;
      try {
        q = JSON.parse(O);
      } catch {
      }
      throw q ?? O;
    } catch (u) {
      let h = u;
      for (const b of s.error.fns)
        b && (h = await b(h, f, y, d));
      if (h = h || {}, l)
        throw h;
      return v === "data" ? void 0 : {
        error: h,
        request: y,
        response: f
      };
    }
  }, o = (d) => (l) => n({ ...l, method: d }), i = (d) => async (l) => {
    const { opts: v, url: y } = await c(l);
    return Ee({
      ...v,
      body: v.body,
      method: d,
      onRequest: async (f, u) => {
        let h = new Request(f, u);
        for (const b of s.request.fns)
          b && (h = await b(h, v));
        return h;
      },
      serializedBody: L(v),
      url: y
    });
  };
  return {
    buildUrl: (d) => V({ ...e, ...d }),
    connect: o("CONNECT"),
    delete: o("DELETE"),
    get: o("GET"),
    getConfig: r,
    head: o("HEAD"),
    interceptors: s,
    options: o("OPTIONS"),
    patch: o("PATCH"),
    post: o("POST"),
    put: o("PUT"),
    request: n,
    setConfig: a,
    sse: {
      connect: i("CONNECT"),
      delete: i("DELETE"),
      get: i("GET"),
      head: i("HEAD"),
      options: i("OPTIONS"),
      patch: i("PATCH"),
      post: i("POST"),
      put: i("PUT"),
      trace: i("TRACE")
    },
    trace: o("TRACE")
  };
}, N = Ne(_e(ne({ baseUrl: "https://localhost:44394/" }))), Be = async (t, e) => {
  const r = await t.getContext(ge);
  if (!r) {
    console.warn("UMB_AUTH_CONTEXT not available — extension API client will not be authenticated");
    return;
  }
  r.configureClient(N), console.log("Hello from my extension 🎉");
}, Re = (t, e) => {
  console.log("Goodbye from my extension 👋");
}, We = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  onInit: Be,
  onUnload: Re
}, Symbol.toStringTag, { value: "Module" }));
class oe {
  static getCssOverrides(e) {
    return (e?.client ?? N).get({
      security: [{ scheme: "bearer", type: "http" }],
      url: "/umbraco/dragonflytheming/api/v1/css-overrides",
      ...e
    });
  }
  static getThemes(e) {
    return (e?.client ?? N).get({
      security: [{ scheme: "bearer", type: "http" }],
      url: "/umbraco/dragonflytheming/api/v1/themes",
      ...e
    });
  }
}
var He = Object.defineProperty, Me = Object.getOwnPropertyDescriptor, ie = (t) => {
  throw TypeError(t);
}, U = (t, e, r, a) => {
  for (var s = a > 1 ? void 0 : a ? Me(e, r) : e, c = t.length - 1, n; c >= 0; c--)
    (n = t[c]) && (s = (a ? n(e, r, s) : n(s)) || s);
  return a && s && He(e, r, s), s;
}, Le = (t, e, r) => e.has(t) || ie("Cannot " + r), Ve = (t, e, r) => e.has(t) ? ie("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, r), F = (t, e, r) => (Le(t, e, "access private method"), r), j, ce, le;
let E = class extends Z(Q) {
  constructor() {
    super(...arguments), Ve(this, j), this.value = "", this._themes = [], this._loading = !0;
  }
  async connectedCallback() {
    super.connectedCallback(), await F(this, j, ce).call(this);
  }
  render() {
    if (this._loading)
      return k`<uui-loader></uui-loader>`;
    if (this._themes.length === 0)
      return k`
                <p class="no-themes">
                    No themes found. Add a folder to the Themes directory to make it available here.
                </p>
            `;
    const t = this._themes.map((e) => ({
      name: e,
      value: e,
      selected: e === this.value
    }));
    return k`
            <uui-select
                .options=${t}
                @change=${F(this, j, le)}
            ></uui-select>
        `;
  }
};
j = /* @__PURE__ */ new WeakSet();
ce = async function() {
  const { data: t, error: e } = await oe.getThemes();
  e ? console.error("ThemePicker: failed to load themes", e) : t && (this._themes = t), this._loading = !1;
};
le = function(t) {
  this.value = t.target.value, this.dispatchEvent(new ee());
};
E.styles = X`
        :host {
            display: block;
        }

        uui-select {
            width: 100%;
        }

        .no-themes {
            color: var(--uui-color-danger);
            margin: 0;
        }
    `;
U([
  K({ type: String })
], E.prototype, "value", 2);
U([
  z()
], E.prototype, "_themes", 2);
U([
  z()
], E.prototype, "_loading", 2);
E = U([
  Y("dragonfly-theme-picker")
], E);
const Je = E, Fe = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  get DragonflyThemePickerElement() {
    return E;
  },
  default: Je
}, Symbol.toStringTag, { value: "Module" }));
var Ge = Object.defineProperty, Qe = Object.getOwnPropertyDescriptor, de = (t) => {
  throw TypeError(t);
}, A = (t, e, r, a) => {
  for (var s = a > 1 ? void 0 : a ? Qe(e, r) : e, c = t.length - 1, n; c >= 0; c--)
    (n = t[c]) && (s = (a ? n(e, r, s) : n(s)) || s);
  return a && s && Ge(e, r, s), s;
}, Xe = (t, e, r) => e.has(t) || de("Cannot " + r), Ke = (t, e, r) => e.has(t) ? de("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, r), G = (t, e, r) => (Xe(t, e, "access private method"), r), $, ue, fe;
let C = class extends Z(Q) {
  constructor() {
    super(...arguments), Ke(this, $), this.value = "", this._files = [], this._loading = !0;
  }
  async connectedCallback() {
    super.connectedCallback(), await G(this, $, ue).call(this);
  }
  render() {
    if (this._loading)
      return k`<uui-loader></uui-loader>`;
    if (this._files.length === 0)
      return k`
                <p class="no-files">
                    No CSS override files found. Add <code>.css</code> files to
                    <code>wwwroot/Themes/~CssOverrides/</code> to make them available here.
                </p>
            `;
    const t = [
      { name: "(none)", value: "", selected: this.value === "" },
      ...this._files.map((e) => ({
        name: e,
        value: e,
        selected: e === this.value
      }))
    ];
    return k`
            <uui-select
                .options=${t}
                @change=${G(this, $, fe)}
            ></uui-select>
        `;
  }
};
$ = /* @__PURE__ */ new WeakSet();
ue = async function() {
  const { data: t, error: e } = await oe.getCssOverrides();
  e ? console.error("CssOverridePicker: failed to load CSS overrides", e) : t && (this._files = t), this._loading = !1;
};
fe = function(t) {
  this.value = t.target.value, this.dispatchEvent(new ee());
};
C.styles = X`
        :host {
            display: block;
        }

        uui-select {
            width: 100%;
        }

        .no-files {
            color: var(--uui-color-danger);
            margin: 0;
        }

        code {
            background: var(--uui-color-surface-emphasis);
            padding: 0.1em 0.35em;
            border-radius: 3px;
            font-size: 0.9em;
        }
    `;
A([
  K({ type: String })
], C.prototype, "value", 2);
A([
  z()
], C.prototype, "_files", 2);
A([
  z()
], C.prototype, "_loading", 2);
C = A([
  Y("dragonfly-css-override-picker")
], C);
const Ye = C, Ze = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  get DragonflyCssOverridePickerElement() {
    return C;
  },
  default: Ye
}, Symbol.toStringTag, { value: "Module" }));
export {
  nt as manifests
};
//# sourceMappingURL=dragonfly-umbraco-theming.js.map
