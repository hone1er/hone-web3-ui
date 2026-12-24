"use client";
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  TipDrawer: () => TipDrawer
});
module.exports = __toCommonJS(index_exports);

// src/components/Tip.tsx
var React5 = __toESM(require("react"));
var import_wagmi = require("wagmi");
var import_viem2 = require("viem");

// src/components/ui/drawer.tsx
var React = __toESM(require("react"));
var import_vaul = require("vaul");

// lib/utils.ts
var import_clsx = require("clsx");
var import_tailwind_merge = require("tailwind-merge");
function cn(...inputs) {
  return (0, import_tailwind_merge.twMerge)((0, import_clsx.clsx)(inputs));
}

// src/components/ui/drawer.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var Drawer = ({
  shouldScaleBackground = true,
  ...props
}) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  import_vaul.Drawer.Root,
  {
    shouldScaleBackground,
    ...props
  }
);
Drawer.displayName = "Drawer";
var DrawerTrigger = import_vaul.Drawer.Trigger;
var DrawerPortal = import_vaul.Drawer.Portal;
var DrawerClose = import_vaul.Drawer.Close;
var DrawerOverlay = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  import_vaul.Drawer.Overlay,
  {
    ref,
    className: cn("fixed inset-0 z-50 bg-black/80", className),
    ...props
  }
));
DrawerOverlay.displayName = import_vaul.Drawer.Overlay.displayName;
var DrawerContent = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DrawerPortal, { children: [
  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawerOverlay, {}),
  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    import_vaul.Drawer.Content,
    {
      ref,
      className: cn(
        "fixed inset-x-0 bottom-0 z-50 mt-24 flex h-auto flex-col rounded-t-[10px] border bg-background",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto mt-4 h-2 w-[100px] rounded-full bg-muted" }),
        children
      ]
    }
  )
] }));
DrawerContent.displayName = "DrawerContent";
var DrawerHeader = ({
  className,
  ...props
}) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  "div",
  {
    className: cn("grid gap-1.5 p-4 text-center sm:text-left", className),
    ...props
  }
);
DrawerHeader.displayName = "DrawerHeader";
var DrawerFooter = ({
  className,
  ...props
}) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  "div",
  {
    className: cn("mt-auto flex flex-col gap-2 p-4", className),
    ...props
  }
);
DrawerFooter.displayName = "DrawerFooter";
var DrawerTitle = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  import_vaul.Drawer.Title,
  {
    ref,
    className: cn(
      "text-lg font-semibold leading-none tracking-tight",
      className
    ),
    ...props
  }
));
DrawerTitle.displayName = import_vaul.Drawer.Title.displayName;
var DrawerDescription = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
  import_vaul.Drawer.Description,
  {
    ref,
    className: cn("text-sm text-muted-foreground", className),
    ...props
  }
));
DrawerDescription.displayName = import_vaul.Drawer.Description.displayName;

// src/components/ui/input.tsx
var React2 = __toESM(require("react"));
var import_jsx_runtime2 = require("react/jsx-runtime");
var Input = React2.forwardRef(
  ({ className, type, ...props }, ref) => {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "input",
      {
        type,
        className: cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        ),
        ref,
        ...props
      }
    );
  }
);
Input.displayName = "Input";

// public/logos/polygon_logo.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
function PolygonLogo(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    "svg",
    {
      width: "360",
      height: "360",
      viewBox: "0 0 360 360",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      ...props,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { width: "360", height: "360", rx: "180", fill: "#6C00F6" }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          "path",
          {
            d: "M218.804 99.5819L168.572 128.432V218.473L140.856 234.539L112.97 218.46V186.313L140.856 170.39L158.786 180.788V154.779L140.699 144.511L90.4795 173.687V231.399L140.869 260.418L191.088 231.399V141.371L218.974 125.291L246.846 141.371V173.374L218.974 189.597L200.887 179.107V204.986L218.804 215.319L269.519 186.47V128.432L218.804 99.5819Z",
            fill: "white"
          }
        )
      ]
    }
  );
}

// public/logos/optimism_logo.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
function OptimismLogo(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
    "svg",
    {
      width: "500",
      height: "500",
      viewBox: "0 0 500 500",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      ...props,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx: "250", cy: "250", r: "250", fill: "#FF0420" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "path",
          {
            d: "M177.133 316.446C162.247 316.446 150.051 312.943 140.544 305.938C131.162 298.808 126.471 288.676 126.471 275.541C126.471 272.789 126.784 269.411 127.409 265.408C129.036 256.402 131.35 245.581 134.352 232.947C142.858 198.547 164.812 181.347 200.213 181.347C209.845 181.347 218.476 182.973 226.107 186.225C233.738 189.352 239.742 194.106 244.12 200.486C248.498 206.74 250.688 214.246 250.688 223.002C250.688 225.629 250.375 228.944 249.749 232.947C247.873 244.08 245.621 254.901 242.994 265.408C238.616 282.546 231.048 295.368 220.29 303.874C209.532 312.255 195.147 316.446 177.133 316.446ZM179.76 289.426C186.766 289.426 192.707 287.362 197.586 283.234C202.59 279.106 206.155 272.789 208.281 264.283C211.158 252.524 213.348 242.266 214.849 233.51C215.349 230.883 215.599 228.194 215.599 225.441C215.599 214.058 209.657 208.366 197.774 208.366C190.768 208.366 184.764 210.43 179.76 214.558C174.882 218.687 171.379 225.004 169.253 233.51C167.001 241.891 164.749 252.149 162.498 264.283C161.997 266.784 161.747 269.411 161.747 272.163C161.747 283.672 167.752 289.426 179.76 289.426Z",
            fill: "white"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "path",
          {
            d: "M259.303 314.57C257.927 314.57 256.863 314.132 256.113 313.256C255.487 312.255 255.3 311.13 255.55 309.879L281.444 187.914C281.694 186.538 282.382 185.412 283.508 184.536C284.634 183.661 285.822 183.223 287.073 183.223H336.985C350.87 183.223 362.003 186.1 370.384 191.854C378.891 197.609 383.144 205.927 383.144 216.81C383.144 219.937 382.769 223.19 382.018 226.567C378.891 240.953 372.574 251.586 363.067 258.466C353.685 265.346 340.8 268.786 324.413 268.786H299.082L290.451 309.879C290.2 311.255 289.512 312.38 288.387 313.256C287.261 314.132 286.072 314.57 284.822 314.57H259.303ZM325.727 242.892C330.98 242.892 335.546 241.453 339.424 238.576C343.427 235.699 346.054 231.571 347.305 226.192C347.68 224.065 347.868 222.189 347.868 220.563C347.868 216.935 346.805 214.183 344.678 212.307C342.551 210.305 338.924 209.305 333.795 209.305H311.278L304.148 242.892H325.727Z",
            fill: "white"
          }
        )
      ]
    }
  );
}

// public/logos/base_logo.tsx
var import_jsx_runtime5 = require("react/jsx-runtime");
function BaseLogo(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
    "svg",
    {
      width: "146",
      height: "146",
      viewBox: "0 0 146 146",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      ...props,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("circle", { cx: "73", cy: "73", r: "73", fill: "#0052FF" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "path",
          {
            d: "M73.323 123.729C101.617 123.729 124.553 100.832 124.553 72.5875C124.553 44.343 101.617 21.4463 73.323 21.4463C46.4795 21.4463 24.4581 42.0558 22.271 68.2887H89.9859V76.8864H22.271C24.4581 103.119 46.4795 123.729 73.323 123.729Z",
            fill: "white"
          }
        )
      ]
    }
  );
}

// public/logos/ethereum_logo.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
function EthereumLogo(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    "svg",
    {
      width: "500",
      height: "500",
      viewBox: "-120 -30 500 500",
      version: "1.1",
      xmlns: "http://www.w3.org/2000/svg",
      ...props,
      children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "g",
        {
          stroke: "none",
          strokeWidth: "1",
          fill: "none",
          fillRule: "evenodd",
          children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("g", { fillRule: "nonzero", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "polygon",
              {
                fill: "#343434",
                points: "127.56 0 125.09 9.14 125.09 279.64 127.56 281.87 255.12 210.98"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "polygon",
              {
                fill: "#8C8C8C",
                points: "127.56 0 0 210.98 127.56 281.87 127.56 150.86"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "polygon",
              {
                fill: "#3C3C3B",
                points: "127.56 302.71 126.14 304.32 126.14 414.35 127.56 417 255.19 237.89"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "polygon",
              {
                fill: "#8C8C8C",
                points: "127.56 417 127.56 302.71 0 237.89"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "polygon",
              {
                fill: "#141414",
                points: "127.56 281.87 255.12 210.98 127.56 150.86"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "polygon",
              {
                fill: "#393939",
                points: "0 210.98 127.56 281.87 127.56 150.86"
              }
            )
          ] })
        }
      )
    }
  );
}

// src/components/ui/select.tsx
var React3 = __toESM(require("react"));
var SelectPrimitive = __toESM(require("@radix-ui/react-select"));
var import_lucide_react = require("lucide-react");
var import_jsx_runtime7 = require("react/jsx-runtime");
var Select = SelectPrimitive.Root;
var SelectValue = SelectPrimitive.Value;
var SelectTrigger = React3.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
  SelectPrimitive.Trigger,
  {
    ref,
    className: cn(
      "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1",
      className
    ),
    ...props,
    children: [
      children,
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SelectPrimitive.Icon, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react.ChevronDown, { className: "h-4 w-4 opacity-50" }) })
    ]
  }
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;
var SelectScrollUpButton = React3.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
  SelectPrimitive.ScrollUpButton,
  {
    ref,
    className: cn(
      "flex cursor-default items-center justify-center py-1",
      className
    ),
    ...props,
    children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react.ChevronUp, { className: "h-4 w-4" })
  }
));
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;
var SelectScrollDownButton = React3.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
  SelectPrimitive.ScrollDownButton,
  {
    ref,
    className: cn(
      "flex cursor-default items-center justify-center py-1",
      className
    ),
    ...props,
    children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react.ChevronDown, { className: "h-4 w-4" })
  }
));
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName;
var SelectContent = React3.forwardRef(({ className, children, position = "popper", ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SelectPrimitive.Portal, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
  SelectPrimitive.Content,
  {
    ref,
    className: cn(
      "relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
      className
    ),
    position,
    ...props,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SelectScrollUpButton, {}),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
        SelectPrimitive.Viewport,
        {
          className: cn(
            "p-1",
            position === "popper" && "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]"
          ),
          children
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SelectScrollDownButton, {})
    ]
  }
) }));
SelectContent.displayName = SelectPrimitive.Content.displayName;
var SelectLabel = React3.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
  SelectPrimitive.Label,
  {
    ref,
    className: cn("py-1.5 pl-8 pr-2 text-sm font-semibold", className),
    ...props
  }
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;
var SelectItem = React3.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
  SelectPrimitive.Item,
  {
    ref,
    className: cn(
      "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    ),
    ...props,
    children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SelectPrimitive.ItemIndicator, { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react.Check, { className: "h-4 w-4" }) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SelectPrimitive.ItemText, { children })
    ]
  }
));
SelectItem.displayName = SelectPrimitive.Item.displayName;
var SelectSeparator = React3.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
  SelectPrimitive.Separator,
  {
    ref,
    className: cn("-mx-1 my-1 h-px bg-muted", className),
    ...props
  }
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

// src/components/ui/button.tsx
var React4 = __toESM(require("react"));
var import_react_slot = require("@radix-ui/react-slot");
var import_class_variance_authority = require("class-variance-authority");
var import_jsx_runtime8 = require("react/jsx-runtime");
var buttonVariants = (0, import_class_variance_authority.cva)(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline"
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
var Button = React4.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? import_react_slot.Slot : "button";
    return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
      Comp,
      {
        className: cn(buttonVariants({ variant, size, className })),
        ref,
        ...props
      }
    );
  }
);
Button.displayName = "Button";

// src/currencies.ts
var import_viem = require("viem");
var builtInTokens = {
  USDC: {
    name: "USD Coin",
    symbol: "USDC",
    decimals: 6,
    addresses: {
      1: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      10: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      137: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      8453: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      42161: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831"
    }
  },
  USDT: {
    name: "Tether USD",
    symbol: "USDT",
    decimals: 6,
    addresses: { 1: "0xdAC17F958D2ee523a2206206994597C13D831ec7" }
  },
  DAI: {
    name: "Dai Stablecoin",
    symbol: "DAI",
    decimals: 18,
    addresses: {
      1: "0x6B175474E89094C44Da98b954EedeAC495271d0F",
      10: "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1",
      137: "0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063",
      8453: "0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb",
      42161: "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1"
    }
  },
  WETH: {
    name: "Wrapped Ether",
    symbol: "WETH",
    decimals: 18,
    addresses: { 137: "0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619" }
  },
  POL: {
    name: "Polygon",
    symbol: "POL",
    decimals: 18,
    addresses: { 1: "0x455e53CBB86018Ac2B8092FdCd39d8444aFFC3F6" }
  }
};
var defaultCurrencies = [
  "native",
  "USDC",
  "USDT",
  "DAI",
  "WETH",
  "POL"
];
function getChainCurrencies(chain, currencies) {
  return currencies.flatMap((currency, index) => {
    const getId = (symbol2) => `${index}:${symbol2}`;
    if (currency === "native") {
      const { name: name2, symbol: symbol2, decimals: decimals2 } = chain.nativeCurrency;
      return [{ id: getId(symbol2), name: name2, symbol: symbol2, decimals: decimals2 }];
    }
    const { name, symbol, decimals, addresses } = typeof currency === "string" ? builtInTokens[currency] : currency;
    const address = addresses[chain.id];
    return address ? [{ id: getId(symbol), name, symbol, decimals, address }] : [];
  });
}
function parseAmount(amount, decimals) {
  const match = /^(\d*)\.?(\d*)$/.exec(amount.trim());
  if (!match || match[2].length > decimals) return void 0;
  const value = (0, import_viem.parseUnits)(`${match[1] || "0"}.${match[2] || "0"}`, decimals);
  return value > 0n ? value : void 0;
}

// src/components/Tip.tsx
var import_jsx_runtime9 = require("react/jsx-runtime");
var transferAbi = (0, import_viem2.parseAbi)(["function transfer(address to, uint256 amount)"]);
var chainLogos = {
  1: EthereumLogo,
  10: OptimismLogo,
  137: PolygonLogo,
  8453: BaseLogo
};
var chainShadows = {
  1: "shadow-gray-600",
  10: "shadow-red-600",
  137: "shadow-violet-600",
  8453: "shadow-blue-600"
};
function getErrorMessage(error) {
  const { shortMessage, message } = error;
  return shortMessage || message || "Something went wrong. Please try again.";
}
function TipDrawer({
  tipJarAddress,
  title = "Send a tip!",
  description = "Show your appreciation with a tip.",
  chains: chainIds,
  currencies: offeredCurrencies = defaultCurrencies,
  trigger,
  className
}) {
  const amountId = React5.useId();
  const [amount, setAmount] = React5.useState("");
  const [currencyId, setCurrencyId] = React5.useState("");
  const [isSending, setIsSending] = React5.useState(false);
  const [error, setError] = React5.useState("");
  const [tip, setTip] = React5.useState();
  const { address: account, chainId: walletChainId } = (0, import_wagmi.useAccount)();
  const currentChainId = (0, import_wagmi.useChainId)();
  const configChains = (0, import_wagmi.useChains)();
  const { switchChainAsync } = (0, import_wagmi.useSwitchChain)();
  const { sendTransactionAsync } = (0, import_wagmi.useSendTransaction)();
  const { writeContractAsync } = (0, import_wagmi.useWriteContract)();
  const receipt = (0, import_wagmi.useWaitForTransactionReceipt)({
    hash: tip?.hash,
    chainId: tip?.chainId,
    // A reverted transaction is an error here, and retrying won't change that.
    // Failed RPC requests are already retried by viem.
    query: { retry: false }
  });
  const chains = chainIds ? chainIds.flatMap((id) => configChains.find((c) => c.id === id) ?? []) : configChains;
  const chain = chains.find(({ id }) => id === currentChainId) ?? chains[0];
  const currencies = chain ? getChainCurrencies(chain, offeredCurrencies) : [];
  const currency = currencies.length === 1 ? currencies[0] : currencies.find(({ id }) => id === currencyId);
  const value = currency && parseAmount(amount, currency.decimals);
  const isRecipientValid = (0, import_viem2.isAddress)(tipJarAddress) && tipJarAddress !== import_viem2.zeroAddress;
  const explorerUrl = configChains.find(({ id }) => id === tip?.chainId)?.blockExplorers?.default.url;
  let hint = "";
  if (!isRecipientValid) {
    hint = "Tips are unavailable: the recipient address is not valid.";
  } else if (!currencies.length) {
    hint = chain ? `There are no currencies to tip with on ${chain.name}.` : "Tips are unavailable: no supported chain is configured.";
  } else if (!account) {
    hint = "Connect your wallet to send a tip.";
  } else if (amount && currency && !value) {
    hint = `Enter an amount above 0 with at most ${currency.decimals} decimal places.`;
  }
  const handleSwitchChain = async (id) => {
    setError("");
    try {
      await switchChainAsync({ chainId: id });
    } catch (error2) {
      setError(getErrorMessage(error2));
    }
  };
  const handleSend = async () => {
    if (!isRecipientValid || !chain || !currency || !value) return;
    const chainId = chain.id;
    setError("");
    setTip(void 0);
    setIsSending(true);
    try {
      if (walletChainId !== chainId) await switchChainAsync({ chainId });
      const hash = currency.address ? await writeContractAsync({
        chainId,
        address: currency.address,
        abi: transferAbi,
        functionName: "transfer",
        args: [tipJarAddress, value]
      }) : await sendTransactionAsync({ chainId, to: tipJarAddress, value });
      setTip({ hash, chainId });
      setAmount("");
    } catch (error2) {
      setError(getErrorMessage(error2));
    } finally {
      setIsSending(false);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(Drawer, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(DrawerTrigger, { asChild: true, children: trigger ?? /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
      Button,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        className: cn("flex items-center gap-2", className),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(PointerIcon, { className: "h-5 w-5", "aria-hidden": true }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { children: "Send Tip" })
        ]
      }
    ) }),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(DrawerContent, { className: "max-h-[90dvh]", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "mx-auto w-full max-w-sm overflow-y-auto", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(DrawerHeader, { className: "space-y-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(DrawerTitle, { children: title }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(DrawerDescription, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { children: description }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex flex-col gap-6 p-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("h3", { className: "text-lg font-semibold", children: "Select Chain" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "flex flex-wrap gap-2", children: chains.map(({ id, name }) => {
          const Logo = chainLogos[id];
          const isSelected = id === chain?.id;
          return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
            Button,
            {
              type: "button",
              onClick: () => handleSwitchChain(id),
              disabled: isSending,
              size: "sm",
              "aria-pressed": isSelected,
              className: cn(
                "h-8 gap-2 border",
                isSelected && "border-primary bg-accent shadow-md",
                isSelected && chainShadows[id]
              ),
              variant: isSelected ? "outline" : "secondary",
              children: [
                Logo && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Logo, { className: "h-5 w-5", "aria-hidden": true }),
                name
              ]
            },
            id
          );
        }) }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
          Select,
          {
            value: currency?.id ?? "",
            onValueChange: setCurrencyId,
            disabled: isSending,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(SelectTrigger, { className: "w-full", "aria-label": "Currency", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(SelectValue, { placeholder: "Currency" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(SelectContent, { children: currencies.map(({ id, name, symbol }) => /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(SelectItem, { value: id, children: [
                name,
                " (",
                symbol,
                ")"
              ] }, id)) })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("label", { htmlFor: amountId, className: "text-sm font-medium", children: "Amount" }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            Input,
            {
              id: amountId,
              placeholder: "Enter amount",
              value: amount,
              onChange: (event) => setAmount(event.target.value),
              disabled: isSending,
              inputMode: "decimal",
              autoComplete: "off"
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
          hint && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "text-muted-foreground", children: hint }),
          error && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("p", { className: "break-words text-red-600", children: error }),
          tip && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("p", { children: [
            receipt.isSuccess ? "Thanks for the tip! \u{1F680}" : receipt.isError ? "Your tip failed or could not be confirmed." : "Tip sent. Waiting for confirmation\u2026",
            " ",
            explorerUrl && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
              "a",
              {
                href: `${explorerUrl}/tx/${tip.hash}`,
                target: "_blank",
                rel: "noopener noreferrer",
                className: "text-blue-500 underline",
                children: "View transaction"
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(DrawerFooter, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          Button,
          {
            type: "button",
            onClick: handleSend,
            disabled: !isRecipientValid || !account || !value || isSending,
            children: isSending ? "Confirm in your wallet\u2026" : currency && value ? `Send ${(0, import_viem2.formatUnits)(value, currency.decimals)} ${currency.symbol}` : "Send"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(DrawerClose, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Button, { type: "button", variant: "outline", children: tip ? "Close" : "Cancel" }) })
      ] })
    ] }) })
  ] });
}
function PointerIcon(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
    "svg",
    {
      ...props,
      xmlns: "http://www.w3.org/2000/svg",
      width: "24",
      height: "24",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M22 14a8 8 0 0 1-8 8" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M18 11v-1a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M14 10V9a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v1" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M10 9.5V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v10" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("path", { d: "M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" })
      ]
    }
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  TipDrawer
});
