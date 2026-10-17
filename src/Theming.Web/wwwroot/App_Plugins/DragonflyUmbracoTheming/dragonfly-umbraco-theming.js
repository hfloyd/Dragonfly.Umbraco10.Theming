import { UMB_AUTH_CONTEXT as ye } from "@umbraco-cms/backoffice/auth";
import { LitElement as G, html as T, css as Q, property as X, state as z, customElement as K } from "@umbraco-cms/backoffice/external/lit";
import { UmbElementMixin as Y } from "@umbraco-cms/backoffice/element-api";
import { UmbChangeEvent as Z } from "@umbraco-cms/backoffice/event";
import { umbHttpClient as ge } from "@umbraco-cms/backoffice/http-client";
const be = [
  {
    name: "Dragonfly Umbraco 10 Theming Entrypoint",
    alias: "DragonflyUmbracoTheming.Entrypoint",
    type: "backofficeEntryPoint",
    js: () => Promise.resolve().then(() => He)
  }
], ve = [
  {
    type: "propertyEditorUi",
    alias: "DragonflyUmbracoTheming.PropertyEditorUi.ThemePicker",
    name: "Dragonfly Theme Picker",
    element: () => Promise.resolve().then(() => Je),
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
  ...be,
  ...ve
], _e = {
  bodySerializer: (t) => JSON.stringify(
    t,
    (e, r) => typeof r == "bigint" ? r.toString() : r
  )
}, we = ({
  onRequest: t,
  onSseError: e,
  onSseEvent: r,
  responseTransformer: a,
  responseValidator: s,
  sseDefaultRetryDelay: l,
  sseMaxRetryAttempts: o,
  sseMaxRetryDelay: i,
  sseSleepFn: c,
  url: f,
  ...n
}) => {
  let u;
  const O = c ?? ((d) => new Promise((p) => setTimeout(p, d)));
  return { stream: async function* () {
    let d = l ?? 3e3, p = 0;
    const S = n.signal ?? new AbortController().signal;
    for (; !S.aborted; ) {
      p++;
      const P = n.headers instanceof Headers ? n.headers : new Headers(n.headers);
      u !== void 0 && P.set("Last-Event-ID", u);
      try {
        const C = {
          redirect: "follow",
          ...n,
          body: n.serializedBody,
          headers: P,
          signal: S
        };
        let g = new Request(f, C);
        t && (g = await t(f, C));
        const m = await (n.fetch ?? globalThis.fetch)(g);
        if (!m.ok)
          throw new Error(
            `SSE failed: ${m.status} ${m.statusText}`
          );
        if (!m.body) throw new Error("No body in SSE response");
        const b = m.body.pipeThrough(new TextDecoderStream()).getReader();
        let q = "";
        const B = () => {
          try {
            b.cancel();
          } catch {
          }
        };
        S.addEventListener("abort", B);
        try {
          for (; ; ) {
            const { done: ue, value: he } = await b.read();
            if (ue) break;
            q += he;
            const W = q.split(`

`);
            q = W.pop() ?? "";
            for (const pe of W) {
              const me = pe.split(`
`), j = [];
              let H;
              for (const y of me)
                if (y.startsWith("data:"))
                  j.push(y.replace(/^data:\s*/, ""));
                else if (y.startsWith("event:"))
                  H = y.replace(/^event:\s*/, "");
                else if (y.startsWith("id:"))
                  u = y.replace(/^id:\s*/, "");
                else if (y.startsWith("retry:")) {
                  const M = Number.parseInt(
                    y.replace(/^retry:\s*/, ""),
                    10
                  );
                  Number.isNaN(M) || (d = M);
                }
              let E, R = !1;
              if (j.length) {
                const y = j.join(`
`);
                try {
                  E = JSON.parse(y), R = !0;
                } catch {
                  E = y;
                }
              }
              R && (s && await s(E), a && (E = await a(E))), r?.({
                data: E,
                event: H,
                id: u,
                retry: d
              }), j.length && (yield E);
            }
          }
        } finally {
          S.removeEventListener("abort", B), b.releaseLock();
        }
        break;
      } catch (C) {
        if (e?.(C), o !== void 0 && p >= o)
          break;
        const g = Math.min(
          d * 2 ** (p - 1),
          i ?? 3e4
        );
        await O(g);
      }
    }
  }() };
}, Se = (t) => {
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
}, Ce = (t) => {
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
}, Ee = (t) => {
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
}, ee = ({
  allowReserved: t,
  explode: e,
  name: r,
  style: a,
  value: s
}) => {
  if (!e) {
    const i = (t ? s : s.map((c) => encodeURIComponent(c))).join(Ce(a));
    switch (a) {
      case "label":
        return `.${i}`;
      case "matrix":
        return `;${r}=${i}`;
      case "simple":
        return i;
      default:
        return `${r}=${i}`;
    }
  }
  const l = Se(a), o = s.map((i) => a === "label" || a === "simple" ? t ? i : encodeURIComponent(i) : D({
    allowReserved: t,
    name: r,
    value: i
  })).join(l);
  return a === "label" || a === "matrix" ? l + o : o;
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
}, te = ({
  allowReserved: t,
  explode: e,
  name: r,
  style: a,
  value: s,
  valueOnly: l
}) => {
  if (s instanceof Date)
    return l ? s.toISOString() : `${r}=${s.toISOString()}`;
  if (a !== "deepObject" && !e) {
    let c = [];
    Object.entries(s).forEach(([n, u]) => {
      c = [
        ...c,
        n,
        t ? u : encodeURIComponent(u)
      ];
    });
    const f = c.join(",");
    switch (a) {
      case "form":
        return `${r}=${f}`;
      case "label":
        return `.${f}`;
      case "matrix":
        return `;${r}=${f}`;
      default:
        return f;
    }
  }
  const o = Ee(a), i = Object.entries(s).map(
    ([c, f]) => D({
      allowReserved: t,
      name: a === "deepObject" ? `${r}[${c}]` : c,
      value: f
    })
  ).join(o);
  return a === "label" || a === "matrix" ? o + i : i;
}, Te = /\{[^{}]+\}/g, Oe = ({ path: t, url: e }) => {
  let r = e;
  const a = e.match(Te);
  if (a)
    for (const s of a) {
      let l = !1, o = s.substring(1, s.length - 1), i = "simple";
      o.endsWith("*") && (l = !0, o = o.substring(0, o.length - 1)), o.startsWith(".") ? (o = o.substring(1), i = "label") : o.startsWith(";") && (o = o.substring(1), i = "matrix");
      const c = t[o];
      if (c == null)
        continue;
      if (Array.isArray(c)) {
        r = r.replace(
          s,
          ee({ explode: l, name: o, style: i, value: c })
        );
        continue;
      }
      if (typeof c == "object") {
        r = r.replace(
          s,
          te({
            explode: l,
            name: o,
            style: i,
            value: c,
            valueOnly: !0
          })
        );
        continue;
      }
      if (i === "matrix") {
        r = r.replace(
          s,
          `;${D({
            name: o,
            value: c
          })}`
        );
        continue;
      }
      const f = encodeURIComponent(
        i === "label" ? `.${c}` : c
      );
      r = r.replace(s, f);
    }
  return r;
}, Pe = ({
  baseUrl: t,
  path: e,
  query: r,
  querySerializer: a,
  url: s
}) => {
  const l = s.startsWith("/") ? s : `/${s}`;
  let o = (t ?? "") + l;
  e && (o = Oe({ path: e, url: o }));
  let i = r ? a(r) : "";
  return i.startsWith("?") && (i = i.substring(1)), i && (o += `?${i}`), o;
};
function ke(t) {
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
}, re = ({
  allowReserved: t,
  array: e,
  object: r
} = {}) => (s) => {
  const l = [];
  if (s && typeof s == "object")
    for (const o in s) {
      const i = s[o];
      if (i != null)
        if (Array.isArray(i)) {
          const c = ee({
            allowReserved: t,
            explode: !0,
            name: o,
            style: "form",
            value: i,
            ...e
          });
          c && l.push(c);
        } else if (typeof i == "object") {
          const c = te({
            allowReserved: t,
            explode: !0,
            name: o,
            style: "deepObject",
            value: i,
            ...r
          });
          c && l.push(c);
        } else {
          const c = D({
            allowReserved: t,
            name: o,
            value: i
          });
          c && l.push(c);
        }
    }
  return l.join("&");
}, xe = (t) => {
  if (!t)
    return "stream";
  const e = t.split(";")[0]?.trim();
  if (e) {
    if (e.startsWith("application/json") || e.endsWith("+json"))
      return "json";
    if (e === "multipart/form-data")
      return "formData";
    if (["application/", "audio/", "image/", "video/"].some(
      (r) => e.startsWith(r)
    ))
      return "blob";
    if (e.startsWith("text/"))
      return "text";
  }
}, $e = (t, e) => e ? !!(t.headers.has(e) || t.query?.[e] || t.headers.get("Cookie")?.includes(`${e}=`)) : !1, ze = async ({
  security: t,
  ...e
}) => {
  for (const r of t) {
    if ($e(e, r.name))
      continue;
    const a = await je(r, e.auth);
    if (!a)
      continue;
    const s = r.name ?? "Authorization";
    switch (r.in) {
      case "query":
        e.query || (e.query = {}), e.query[s] = a;
        break;
      case "cookie":
        e.headers.append("Cookie", `${s}=${a}`);
        break;
      default:
        e.headers.set(s, a);
        break;
    }
  }
}, L = (t) => Pe({
  baseUrl: t.baseUrl,
  path: t.path,
  query: t.query,
  querySerializer: typeof t.querySerializer == "function" ? t.querySerializer : re(t.querySerializer),
  url: t.url
}), V = (t, e) => {
  const r = { ...t, ...e };
  return r.baseUrl?.endsWith("/") && (r.baseUrl = r.baseUrl.substring(0, r.baseUrl.length - 1)), r.headers = se(t.headers, e.headers), r;
}, De = (t) => {
  const e = [];
  return t.forEach((r, a) => {
    e.push([a, r]);
  }), e;
}, se = (...t) => {
  const e = new Headers();
  for (const r of t) {
    if (!r)
      continue;
    const a = r instanceof Headers ? De(r) : Object.entries(r);
    for (const [s, l] of a)
      if (l === null)
        e.delete(s);
      else if (Array.isArray(l))
        for (const o of l)
          e.append(s, o);
      else l !== void 0 && e.set(
        s,
        typeof l == "object" ? JSON.stringify(l) : l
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
}), Ue = re({
  allowReserved: !1,
  array: {
    explode: !0,
    style: "form"
  },
  object: {
    explode: !0,
    style: "deepObject"
  }
}), qe = {
  "Content-Type": "application/json"
}, ae = (t = {}) => ({
  ..._e,
  headers: qe,
  parseAs: "auto",
  querySerializer: Ue,
  ...t
}), Ie = (t = {}) => {
  let e = V(ae(), t);
  const r = () => ({ ...e }), a = (f) => (e = V(e, f), r()), s = Ae(), l = async (f) => {
    const n = {
      ...e,
      ...f,
      fetch: f.fetch ?? e.fetch ?? globalThis.fetch,
      headers: se(e.headers, f.headers),
      serializedBody: void 0
    };
    n.security && await ze({
      ...n,
      security: n.security
    }), n.requestValidator && await n.requestValidator(n), n.body !== void 0 && n.bodySerializer && (n.serializedBody = n.bodySerializer(n.body)), (n.body === void 0 || n.serializedBody === "") && n.headers.delete("Content-Type");
    const u = L(n);
    return { opts: n, url: u };
  }, o = async (f) => {
    const { opts: n, url: u } = await l(f), O = {
      redirect: "follow",
      ...n,
      body: ke(n)
    };
    let v = new Request(u, O);
    for (const h of s.request.fns)
      h && (v = await h(v, n));
    const k = n.fetch;
    let d = await k(v);
    for (const h of s.response.fns)
      h && (d = await h(d, v, n));
    const p = {
      request: v,
      response: d
    };
    if (d.ok) {
      const h = (n.parseAs === "auto" ? xe(d.headers.get("Content-Type")) : n.parseAs) ?? "json";
      if (d.status === 204 || d.headers.get("Content-Length") === "0") {
        let b;
        switch (h) {
          case "arrayBuffer":
          case "blob":
          case "text":
            b = await d[h]();
            break;
          case "formData":
            b = new FormData();
            break;
          case "stream":
            b = d.body;
            break;
          default:
            b = {};
            break;
        }
        return n.responseStyle === "data" ? b : {
          data: b,
          ...p
        };
      }
      let m;
      switch (h) {
        case "arrayBuffer":
        case "blob":
        case "formData":
        case "json":
        case "text":
          m = await d[h]();
          break;
        case "stream":
          return n.responseStyle === "data" ? d.body : {
            data: d.body,
            ...p
          };
      }
      return h === "json" && (n.responseValidator && await n.responseValidator(m), n.responseTransformer && (m = await n.responseTransformer(m))), n.responseStyle === "data" ? m : {
        data: m,
        ...p
      };
    }
    const S = await d.text();
    let P;
    try {
      P = JSON.parse(S);
    } catch {
    }
    const C = P ?? S;
    let g = C;
    for (const h of s.error.fns)
      h && (g = await h(C, d, v, n));
    if (g = g || {}, n.throwOnError)
      throw g;
    return n.responseStyle === "data" ? void 0 : {
      error: g,
      ...p
    };
  }, i = (f) => (n) => o({ ...n, method: f }), c = (f) => async (n) => {
    const { opts: u, url: O } = await l(n);
    return we({
      ...u,
      body: u.body,
      headers: u.headers,
      method: f,
      onRequest: async (v, k) => {
        let d = new Request(v, k);
        for (const p of s.request.fns)
          p && (d = await p(d, u));
        return d;
      },
      url: O
    });
  };
  return {
    buildUrl: L,
    connect: i("CONNECT"),
    delete: i("DELETE"),
    get: i("GET"),
    getConfig: r,
    head: i("HEAD"),
    interceptors: s,
    options: i("OPTIONS"),
    patch: i("PATCH"),
    post: i("POST"),
    put: i("PUT"),
    request: o,
    setConfig: a,
    sse: {
      connect: c("CONNECT"),
      delete: c("DELETE"),
      get: c("GET"),
      head: c("HEAD"),
      options: c("OPTIONS"),
      patch: c("PATCH"),
      post: c("POST"),
      put: c("PUT"),
      trace: c("TRACE")
    },
    trace: i("TRACE")
  };
}, Ne = (t) => ({
  ...t,
  ...ge.getConfig()
}), N = Ie(Ne(ae({
  baseUrl: "https://localhost:44394"
}))), Be = async (t, e) => {
  const r = await t.getContext(ye);
  if (!r) {
    console.warn("UMB_AUTH_CONTEXT not available — extension API client will not be authenticated");
    return;
  }
  r.configureClient(N), console.log("Hello from my extension 🎉");
}, We = (t, e) => {
  console.log("Goodbye from my extension 👋");
}, He = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  onInit: Be,
  onUnload: We
}, Symbol.toStringTag, { value: "Module" }));
class ne {
  static getCssOverrides(e) {
    return (e?.client ?? N).get({
      security: [
        {
          scheme: "bearer",
          type: "http"
        }
      ],
      url: "/umbraco/dragonflytheming/api/v1/css-overrides",
      ...e
    });
  }
  static getThemes(e) {
    return (e?.client ?? N).get({
      security: [
        {
          scheme: "bearer",
          type: "http"
        }
      ],
      url: "/umbraco/dragonflytheming/api/v1/themes",
      ...e
    });
  }
}
var Re = Object.defineProperty, Me = Object.getOwnPropertyDescriptor, oe = (t) => {
  throw TypeError(t);
}, A = (t, e, r, a) => {
  for (var s = a > 1 ? void 0 : a ? Me(e, r) : e, l = t.length - 1, o; l >= 0; l--)
    (o = t[l]) && (s = (a ? o(e, r, s) : o(s)) || s);
  return a && s && Re(e, r, s), s;
}, Le = (t, e, r) => e.has(t) || oe("Cannot " + r), Ve = (t, e, r) => e.has(t) ? oe("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, r), F = (t, e, r) => (Le(t, e, "access private method"), r), x, ie, ce;
let _ = class extends Y(G) {
  constructor() {
    super(...arguments), Ve(this, x), this.value = "", this._themes = [], this._loading = !0;
  }
  async connectedCallback() {
    super.connectedCallback(), await F(this, x, ie).call(this);
  }
  render() {
    if (this._loading)
      return T`<uui-loader></uui-loader>`;
    if (this._themes.length === 0)
      return T`
                <p class="no-themes">
                    No themes found. Add a folder to the Themes directory to make it available here.
                </p>
            `;
    const t = this._themes.map((e) => ({
      name: e,
      value: e,
      selected: e === this.value
    }));
    return T`
            <uui-select
                .options=${t}
                @change=${F(this, x, ce)}
            ></uui-select>
        `;
  }
};
x = /* @__PURE__ */ new WeakSet();
ie = async function() {
  const { data: t, error: e } = await ne.getThemes();
  e ? console.error("ThemePicker: failed to load themes", e) : t && (this._themes = t), this._loading = !1;
};
ce = function(t) {
  this.value = t.target.value, this.dispatchEvent(new Z());
};
_.styles = Q`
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
A([
  X({ type: String })
], _.prototype, "value", 2);
A([
  z()
], _.prototype, "_themes", 2);
A([
  z()
], _.prototype, "_loading", 2);
_ = A([
  K("dragonfly-theme-picker")
], _);
const Fe = _, Je = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  get DragonflyThemePickerElement() {
    return _;
  },
  default: Fe
}, Symbol.toStringTag, { value: "Module" }));
var Ge = Object.defineProperty, Qe = Object.getOwnPropertyDescriptor, le = (t) => {
  throw TypeError(t);
}, U = (t, e, r, a) => {
  for (var s = a > 1 ? void 0 : a ? Qe(e, r) : e, l = t.length - 1, o; l >= 0; l--)
    (o = t[l]) && (s = (a ? o(e, r, s) : o(s)) || s);
  return a && s && Ge(e, r, s), s;
}, Xe = (t, e, r) => e.has(t) || le("Cannot " + r), Ke = (t, e, r) => e.has(t) ? le("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, r), J = (t, e, r) => (Xe(t, e, "access private method"), r), $, de, fe;
let w = class extends Y(G) {
  constructor() {
    super(...arguments), Ke(this, $), this.value = "", this._files = [], this._loading = !0;
  }
  async connectedCallback() {
    super.connectedCallback(), await J(this, $, de).call(this);
  }
  render() {
    if (this._loading)
      return T`<uui-loader></uui-loader>`;
    if (this._files.length === 0)
      return T`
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
    return T`
            <uui-select
                .options=${t}
                @change=${J(this, $, fe)}
            ></uui-select>
        `;
  }
};
$ = /* @__PURE__ */ new WeakSet();
de = async function() {
  const { data: t, error: e } = await ne.getCssOverrides();
  e ? console.error("CssOverridePicker: failed to load CSS overrides", e) : t && (this._files = t), this._loading = !1;
};
fe = function(t) {
  this.value = t.target.value, this.dispatchEvent(new Z());
};
w.styles = Q`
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
U([
  X({ type: String })
], w.prototype, "value", 2);
U([
  z()
], w.prototype, "_files", 2);
U([
  z()
], w.prototype, "_loading", 2);
w = U([
  K("dragonfly-css-override-picker")
], w);
const Ye = w, Ze = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  get DragonflyCssOverridePickerElement() {
    return w;
  },
  default: Ye
}, Symbol.toStringTag, { value: "Module" }));
export {
  nt as manifests
};
//# sourceMappingURL=dragonfly-umbraco-theming.js.map
