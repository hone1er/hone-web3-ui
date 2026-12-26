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
  AddressBadge: () => AddressBadge,
  AddressInput: () => AddressInput,
  AllowanceTable: () => AllowanceTable,
  ApproveAndCallButton: () => ApproveAndCallButton,
  ChainGuard: () => ChainGuard,
  CryptoCheckout: () => CryptoCheckout,
  GasFeePreview: () => GasFeePreview,
  SiweButton: () => SiweButton,
  SplitPaymentDrawer: () => SplitPaymentDrawer,
  TipDrawer: () => TipDrawer,
  TokenAmountInput: () => TokenAmountInput,
  TokenGate: () => TokenGate,
  TxStatus: () => TxStatus,
  formatSiweMessage: () => formatSiweMessage,
  getPaymentUri: () => getPaymentUri,
  getSplitBps: () => getSplitBps,
  getWalletErrorMessage: () => getWalletErrorMessage,
  splitAmount: () => splitAmount,
  usdToTokenAmount: () => usdToTokenAmount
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

// src/components/AddressBadge.tsx
var React6 = __toESM(require("react"));
var import_lucide_react2 = require("lucide-react");
var import_viem3 = require("viem");
var import_ens = require("viem/ens");
var import_wagmi2 = require("wagmi");
var import_jsx_runtime10 = require("react/jsx-runtime");
var sizeClasses = {
  sm: {
    container: "gap-1.5 px-2 py-1 text-xs",
    avatar: "h-4 w-4",
    icon: "h-3 w-3",
    action: "h-5 w-5"
  },
  md: {
    container: "gap-2 px-2.5 py-1.5 text-sm",
    avatar: "h-5 w-5",
    icon: "h-3.5 w-3.5",
    action: "h-6 w-6"
  },
  lg: {
    container: "gap-2.5 px-3 py-2 text-base",
    avatar: "h-6 w-6",
    icon: "h-4 w-4",
    action: "h-7 w-7"
  }
};
function truncateAddress(address, prefixLength, suffixLength) {
  if (address.length <= prefixLength + suffixLength + 1) return address;
  return `${address.slice(0, prefixLength)}\u2026${address.slice(-suffixLength)}`;
}
function safeNormalizeEns(name) {
  if (!name) return void 0;
  try {
    return (0, import_ens.normalize)(name);
  } catch {
    return name;
  }
}
function getIdenticonStyle(seed) {
  const hex = seed.replace(/^0x/i, "").padEnd(12, "0");
  const hue1 = parseInt(hex.slice(0, 4), 16) % 360;
  const hue2 = (hue1 + 60 + parseInt(hex.slice(4, 8), 16) % 120) % 360;
  return {
    background: `linear-gradient(135deg, hsl(${hue1} 70% 55%), hsl(${hue2} 70% 45%))`
  };
}
function buildExplorerAddressUrl(explorerUrl, address) {
  if (!explorerUrl) return void 0;
  const trimmed = explorerUrl.replace(/\/+$/, "");
  if (trimmed.includes("/address/")) return trimmed;
  return `${trimmed}/address/${address}`;
}
function AddressBadge({
  address,
  chainId,
  ensChainId = 1,
  showEns = true,
  showAvatar = true,
  copyable = true,
  showExplorerLink = true,
  explorerUrl,
  prefixLength = 6,
  suffixLength = 4,
  full = false,
  size = "md",
  copiedDuration = 2e3,
  onCopy,
  className
}) {
  const [copied, setCopied] = React6.useState(false);
  const [avatarFailed, setAvatarFailed] = React6.useState(false);
  const copyTimerRef = React6.useRef(null);
  const validAddress = (0, import_viem3.isAddress)(address, { strict: false }) ? (0, import_viem3.getAddress)(address) : void 0;
  const displayAddress = validAddress ?? address;
  const currentChainId = (0, import_wagmi2.useChainId)();
  const chains = (0, import_wagmi2.useChains)();
  const targetChainId = chainId ?? currentChainId;
  const { data: ensName } = (0, import_wagmi2.useEnsName)({
    address: validAddress,
    chainId: ensChainId,
    query: { enabled: Boolean(showEns && validAddress) }
  });
  const normalizedEns = safeNormalizeEns(ensName);
  const { data: ensAvatar } = (0, import_wagmi2.useEnsAvatar)({
    name: normalizedEns,
    chainId: ensChainId,
    query: { enabled: Boolean(showAvatar && showEns && normalizedEns) }
  });
  React6.useEffect(() => {
    setAvatarFailed(false);
  }, [ensAvatar]);
  React6.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);
  const chainExplorerBase = chains.find(({ id }) => id === targetChainId)?.blockExplorers?.default?.url;
  const resolvedExplorerUrl = buildExplorerAddressUrl(
    explorerUrl ?? chainExplorerBase,
    displayAddress
  );
  const formattedAddress = full ? displayAddress : truncateAddress(displayAddress, prefixLength, suffixLength);
  const primaryLabel = showEns && ensName ? ensName : formattedAddress;
  const styles = sizeClasses[size];
  const handleCopy = async () => {
    if (!validAddress) return;
    try {
      let didCopy = false;
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(displayAddress);
        didCopy = true;
      } else if (typeof document !== "undefined" && document.execCommand) {
        const textarea = document.createElement("textarea");
        textarea.value = displayAddress;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        try {
          didCopy = document.execCommand("copy");
        } finally {
          document.body.removeChild(textarea);
        }
      }
      if (!didCopy) {
        setCopied(false);
        return;
      }
      setCopied(true);
      onCopy?.(displayAddress);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
      }, copiedDuration);
    } catch {
      setCopied(false);
    }
  };
  if (!validAddress) {
    return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
      "span",
      {
        role: "status",
        className: cn(
          "inline-flex items-center rounded-md border border-red-300 bg-background font-medium text-red-600",
          styles.container,
          className
        ),
        children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { children: "Invalid address" })
      }
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(
    "span",
    {
      className: cn(
        "inline-flex items-center rounded-md border border-input bg-background font-medium text-foreground",
        styles.container,
        className
      ),
      children: [
        showAvatar && (ensAvatar && !avatarFailed ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "img",
          {
            src: ensAvatar,
            alt: ensName ?? displayAddress,
            onError: () => setAvatarFailed(true),
            className: cn("shrink-0 rounded-full object-cover", styles.avatar)
          }
        ) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "span",
          {
            "aria-hidden": "true",
            style: getIdenticonStyle(displayAddress),
            className: cn("shrink-0 rounded-full", styles.avatar)
          }
        )),
        /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "span",
          {
            className: cn("truncate", !(showEns && ensName) && "font-mono"),
            title: displayAddress,
            children: primaryLabel
          }
        ),
        copyable && /* @__PURE__ */ (0, import_jsx_runtime10.jsxs)(import_jsx_runtime10.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
            "button",
            {
              type: "button",
              onClick: handleCopy,
              "aria-label": copied ? "Copied address" : "Copy address",
              title: copied ? "Copied!" : "Copy address",
              className: cn(
                "inline-flex shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                styles.action
              ),
              children: copied ? /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
                import_lucide_react2.Check,
                {
                  className: cn(styles.icon, "text-emerald-600"),
                  "aria-hidden": true
                }
              ) : /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react2.Copy, { className: styles.icon, "aria-hidden": true })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("span", { className: "sr-only", "aria-live": "polite", children: copied ? "Address copied" : "" })
        ] }),
        showExplorerLink && resolvedExplorerUrl && /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
          "a",
          {
            href: resolvedExplorerUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            "aria-label": "View on block explorer",
            title: "View on block explorer",
            className: cn(
              "inline-flex shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              styles.action
            ),
            children: /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(import_lucide_react2.ExternalLink, { className: styles.icon, "aria-hidden": true })
          }
        )
      ]
    }
  );
}

// src/components/AddressInput.tsx
var React7 = __toESM(require("react"));
var import_lucide_react3 = require("lucide-react");
var import_viem4 = require("viem");
var import_ens2 = require("viem/ens");
var import_wagmi3 = require("wagmi");
var import_jsx_runtime11 = require("react/jsx-runtime");
function truncateAddress2(address) {
  return `${address.slice(0, 6)}\u2026${address.slice(-4)}`;
}
function getIdenticonStyle2(seed) {
  const hex = seed.replace(/^0x/i, "").padEnd(12, "0");
  const hue1 = parseInt(hex.slice(0, 4), 16) % 360;
  const hue2 = (hue1 + 60 + parseInt(hex.slice(4, 8), 16) % 120) % 360;
  return {
    background: `linear-gradient(135deg, hsl(${hue1} 70% 55%), hsl(${hue2} 70% 45%))`
  };
}
function looksLikeEnsName(value) {
  if (!value || value.startsWith("0x") || value.startsWith("0X")) return false;
  if (/\s/.test(value)) return false;
  const parts = value.split(".");
  return parts.length >= 2 && parts.every((part) => part.length > 0);
}
function tryNormalizeEns(value) {
  try {
    return { normalized: (0, import_ens2.normalize)(value), invalid: false };
  } catch {
    return { normalized: void 0, invalid: true };
  }
}
function AddressInput({
  value,
  defaultValue = "",
  onChange,
  onResolve,
  ensChainId = 1,
  enableEns = true,
  strictChecksum = true,
  disallowZeroAddress = false,
  label,
  placeholder = "0x\u2026 or name.eth",
  disabled = false,
  id,
  name,
  error: externalError,
  className,
  inputClassName
}) {
  const generatedId = React7.useId();
  const inputId = id ?? generatedId;
  const statusId = `${inputId}-status`;
  const isControlled = value !== void 0;
  const [internalValue, setInternalValue] = React7.useState(defaultValue);
  const [avatarFailed, setAvatarFailed] = React7.useState(false);
  const rawValue = isControlled ? value : internalValue;
  const trimmed = rawValue.trim();
  let directAddress = null;
  let syncError = null;
  let ensLookupName;
  if (trimmed) {
    if (trimmed.startsWith("0x") || trimmed.startsWith("0X")) {
      if (!(0, import_viem4.isAddress)(trimmed, { strict: false })) {
        syncError = "Invalid Ethereum address.";
      } else if (strictChecksum && !(0, import_viem4.isAddress)(trimmed, { strict: true })) {
        syncError = "Invalid address checksum.";
      } else {
        const checksummed = (0, import_viem4.getAddress)(trimmed);
        if (disallowZeroAddress && checksummed === import_viem4.zeroAddress) {
          syncError = "Zero address is not allowed.";
        } else {
          directAddress = checksummed;
        }
      }
    } else if (looksLikeEnsName(trimmed)) {
      if (!enableEns) {
        syncError = "Invalid Ethereum address.";
      } else {
        const { normalized, invalid } = tryNormalizeEns(trimmed);
        if (invalid || !normalized) {
          syncError = "Invalid ENS name.";
        } else {
          ensLookupName = normalized;
        }
      }
    } else {
      syncError = "Enter a valid Ethereum address or ENS name.";
    }
  }
  const ensAddressQuery = (0, import_wagmi3.useEnsAddress)({
    name: ensLookupName,
    chainId: ensChainId,
    query: { enabled: Boolean(enableEns && ensLookupName) }
  });
  const reverseEnsQuery = (0, import_wagmi3.useEnsName)({
    address: directAddress ?? void 0,
    chainId: ensChainId,
    query: { enabled: Boolean(enableEns && directAddress) }
  });
  let resolvedAddress = directAddress;
  let asyncError = null;
  if (ensLookupName) {
    if (ensAddressQuery.isError) {
      asyncError = "Could not resolve ENS name.";
    } else if (ensAddressQuery.isSuccess) {
      if (!ensAddressQuery.data) {
        asyncError = "ENS name could not be resolved.";
      } else {
        const checksummed = (0, import_viem4.getAddress)(ensAddressQuery.data);
        if (disallowZeroAddress && checksummed === import_viem4.zeroAddress) {
          asyncError = "Zero address is not allowed.";
        } else {
          resolvedAddress = checksummed;
        }
      }
    }
  }
  const resolvedEnsName = ensLookupName ? resolvedAddress ? ensLookupName : null : reverseEnsQuery.data ?? null;
  const avatarQueryName = React7.useMemo(() => {
    if (!enableEns || !resolvedEnsName) return void 0;
    return tryNormalizeEns(resolvedEnsName).normalized;
  }, [enableEns, resolvedEnsName]);
  const ensAvatarQuery = (0, import_wagmi3.useEnsAvatar)({
    name: avatarQueryName,
    chainId: ensChainId,
    query: { enabled: Boolean(avatarQueryName) }
  });
  const resolvedAvatar = ensAvatarQuery.data ?? null;
  React7.useEffect(() => {
    setAvatarFailed(false);
  }, [resolvedAvatar]);
  const isResolving = Boolean(
    ensLookupName && (ensAddressQuery.isLoading || ensAddressQuery.isFetching) && !resolvedAddress && !asyncError
  );
  const displayError = externalError || syncError || asyncError;
  const onChangeRef = React7.useRef(onChange);
  onChangeRef.current = onChange;
  const onResolveRef = React7.useRef(onResolve);
  onResolveRef.current = onResolve;
  const hasMountedRef = React7.useRef(false);
  const lastEmittedChangeRef = React7.useRef("");
  const lastEmittedResolveRef = React7.useRef("");
  React7.useEffect(() => {
    const changeKey = `${resolvedAddress ?? ""}|${rawValue}`;
    const resolveKey = `${resolvedAddress ?? ""}|${resolvedEnsName ?? ""}|${resolvedAvatar ?? ""}|${trimmed}`;
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      lastEmittedChangeRef.current = changeKey;
      if (resolvedAddress) {
        lastEmittedResolveRef.current = resolveKey;
        onResolveRef.current?.({
          address: resolvedAddress,
          ensName: resolvedEnsName,
          ensAvatar: resolvedAvatar,
          input: trimmed
        });
      }
      return;
    }
    if (changeKey !== lastEmittedChangeRef.current) {
      lastEmittedChangeRef.current = changeKey;
      onChangeRef.current?.(resolvedAddress, rawValue);
    }
    if (resolveKey !== lastEmittedResolveRef.current) {
      lastEmittedResolveRef.current = resolveKey;
      onResolveRef.current?.({
        address: resolvedAddress,
        ensName: resolvedEnsName,
        ensAvatar: resolvedAvatar,
        input: trimmed
      });
    }
  }, [resolvedAddress, resolvedEnsName, resolvedAvatar, rawValue, trimmed]);
  const handleInputChange = (event) => {
    const next = event.target.value;
    if (!isControlled) {
      setInternalValue(next);
    }
    if (isControlled) {
      const nextTrimmed = next.trim();
      let nextAddress = null;
      if (nextTrimmed && (nextTrimmed.startsWith("0x") || nextTrimmed.startsWith("0X")) && (0, import_viem4.isAddress)(nextTrimmed, { strict: strictChecksum })) {
        const checksummed = (0, import_viem4.getAddress)(nextTrimmed);
        if (!disallowZeroAddress || checksummed !== import_viem4.zeroAddress) {
          nextAddress = checksummed;
        }
      }
      lastEmittedChangeRef.current = `${nextAddress ?? ""}|${next}`;
      onChangeRef.current?.(nextAddress, next);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: cn("flex flex-col gap-2", className), children: [
    label && /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("label", { htmlFor: inputId, className: "text-sm font-medium", children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "relative flex items-center", children: [
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
        Input,
        {
          id: inputId,
          name,
          value: rawValue,
          onChange: handleInputChange,
          placeholder,
          disabled,
          autoComplete: "off",
          spellCheck: false,
          "aria-invalid": Boolean(displayError),
          "aria-describedby": displayError || isResolving || resolvedAddress ? statusId : void 0,
          className: cn(
            "pr-9 font-mono",
            displayError && "border-red-500 focus-visible:ring-red-500",
            inputClassName
          )
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "pointer-events-none absolute right-3 flex items-center", children: isResolving ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
        import_lucide_react3.Loader2,
        {
          className: "h-4 w-4 animate-spin text-muted-foreground",
          "aria-hidden": true
        }
      ) : displayError ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_lucide_react3.AlertCircle, { className: "h-4 w-4 text-red-600", "aria-hidden": true }) : resolvedAddress ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(import_lucide_react3.Check, { className: "h-4 w-4 text-emerald-600", "aria-hidden": true }) : null })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { id: statusId, className: "text-sm empty:hidden", "aria-live": "polite", children: displayError ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { role: "alert", className: "text-red-600", children: displayError }) : isResolving ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("p", { className: "text-muted-foreground", children: "Resolving ENS name\u2026" }) : resolvedAddress ? /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "flex items-center gap-2 rounded-md border border-input bg-muted/40 px-2.5 py-1.5 text-xs", children: [
      resolvedAvatar && !avatarFailed ? /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
        "img",
        {
          src: resolvedAvatar,
          alt: resolvedEnsName ?? resolvedAddress,
          onError: () => setAvatarFailed(true),
          className: "h-5 w-5 shrink-0 rounded-full object-cover"
        }
      ) : /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
        "span",
        {
          "aria-hidden": "true",
          style: getIdenticonStyle2(resolvedAddress),
          className: "h-5 w-5 shrink-0 rounded-full"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)("div", { className: "flex min-w-0 flex-col", children: [
        resolvedEnsName && /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "truncate font-medium text-foreground", children: resolvedEnsName }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(
          "span",
          {
            className: "truncate font-mono text-muted-foreground",
            title: resolvedAddress,
            children: truncateAddress2(resolvedAddress)
          }
        )
      ] })
    ] }) : null })
  ] });
}

// src/components/AllowanceTable.tsx
var React8 = __toESM(require("react"));
var import_wagmi4 = require("wagmi");
var import_actions = require("wagmi/actions");
var import_viem5 = require("viem");
var import_jsx_runtime12 = require("react/jsx-runtime");
var approveAbi = (0, import_viem5.parseAbi)([
  "function approve(address spender, uint256 amount)"
]);
var unlimitedThreshold = import_viem5.maxUint256 / 2n;
function getErrorMessage2(error) {
  const { shortMessage, message } = error ?? {};
  return shortMessage || message || "Something went wrong. Please try again.";
}
var shorten = (address) => `${address.slice(0, 6)}\u2026${address.slice(-4)}`;
function AllowanceTable({ items, className }) {
  const [rows, setRows] = React8.useState({});
  const [capping, setCapping] = React8.useState();
  const [capAmount, setCapAmount] = React8.useState("");
  const config = (0, import_wagmi4.useConfig)();
  const { address: account, chainId: walletChainId } = (0, import_wagmi4.useAccount)();
  const currentChainId = (0, import_wagmi4.useChainId)();
  const { switchChainAsync } = (0, import_wagmi4.useSwitchChain)();
  const { writeContractAsync } = (0, import_wagmi4.useWriteContract)();
  const resolved = items.map((item) => ({
    ...item,
    chainId: item.chainId ?? currentChainId
  }));
  const keyOf = (item) => `${item.chainId}:${item.token}:${item.spender}`;
  const contracts = resolved.flatMap((item) => {
    const base = { chainId: item.chainId, address: item.token, abi: import_viem5.erc20Abi };
    return [
      {
        ...base,
        functionName: "allowance",
        args: [account, item.spender]
      },
      ...item.symbol === void 0 ? [{ ...base, functionName: "symbol" }] : [],
      ...item.decimals === void 0 ? [{ ...base, functionName: "decimals" }] : []
    ];
  });
  const reads = (0, import_wagmi4.useReadContracts)({
    contracts,
    query: { enabled: !!account && items.length > 0 }
  });
  let cursor = 0;
  const entries = resolved.map((item) => {
    const results = reads.data;
    const next = () => results?.[cursor++];
    const allowance = next();
    const symbol = item.symbol === void 0 ? next() : void 0;
    const decimals = item.decimals === void 0 ? next() : void 0;
    return {
      item,
      key: keyOf(item),
      allowance: allowance?.status === "success" ? allowance.result : void 0,
      symbol: item.symbol ?? (symbol?.status === "success" ? symbol.result : ""),
      decimals: item.decimals ?? (decimals?.status === "success" ? Number(decimals.result) : void 0),
      failed: allowance?.status === "failure"
    };
  });
  const setRow = (key, state) => setRows((rows2) => {
    const { [key]: _, ...rest } = rows2;
    return state ? { ...rest, [key]: state } : rest;
  });
  const sendApproval = async (item, key, value) => {
    setRow(key, { status: "pending" });
    try {
      if (walletChainId !== item.chainId) {
        await switchChainAsync({ chainId: item.chainId });
      }
      const hash = await writeContractAsync({
        chainId: item.chainId,
        address: item.token,
        abi: approveAbi,
        functionName: "approve",
        args: [item.spender, value]
      });
      const receipt = await (0, import_actions.waitForTransactionReceipt)(config, {
        chainId: item.chainId,
        hash
      });
      if (receipt.status !== "success") {
        throw new Error("The transaction failed.");
      }
      setRow(key, { status: "confirmed" });
      await reads.refetch();
    } catch (error) {
      setRow(key, { status: "error", error: getErrorMessage2(error) });
    }
  };
  if (!account) {
    return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { className: `text-sm text-muted-foreground ${className ?? ""}`.trim(), children: "Connect your wallet to see your token allowances." });
  }
  if (!items.length) {
    return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { className: `text-sm text-muted-foreground ${className ?? ""}`.trim(), children: "No allowances to show." });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("div", { className, children: /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("table", { className: "w-full text-sm", children: [
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("tr", { className: "border-b text-left", children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("th", { className: "p-2 font-medium", children: "Spender" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("th", { className: "p-2 font-medium", children: "Token" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("th", { className: "p-2 font-medium", children: "Allowance" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("th", { className: "p-2 font-medium", children: "Actions" })
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("tbody", { children: entries.map(({ item, key, allowance, symbol, decimals, failed }) => {
      const row = rows[key];
      const isPending = row?.status === "pending";
      const isCapping = capping === key;
      const capValue = decimals === void 0 || !/^\d*\.?\d+$|^\d+\.?$/.test(capAmount.trim()) ? void 0 : (() => {
        const [whole, fraction = ""] = capAmount.trim().split(".");
        return fraction.length > decimals ? void 0 : (0, import_viem5.parseUnits)(
          `${whole || "0"}.${fraction || "0"}`,
          decimals
        );
      })();
      return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("tr", { className: "border-b align-top", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("td", { className: "p-2", children: item.spenderName ?? shorten(item.spender) }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("td", { className: "p-2", children: symbol || shorten(item.token) }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("td", { className: "p-2", children: allowance === void 0 || decimals === void 0 ? failed ? "Unavailable" : "Loading\u2026" : allowance >= unlimitedThreshold ? "Unlimited" : (0, import_viem5.formatUnits)(allowance, decimals) }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("td", { className: "p-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
              Button,
              {
                type: "button",
                size: "sm",
                variant: "outline",
                onClick: () => sendApproval(item, key, 0n),
                disabled: isPending || !allowance,
                "aria-label": `Revoke ${item.spenderName ?? item.spender}`,
                children: "Revoke"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
              Button,
              {
                type: "button",
                size: "sm",
                variant: "secondary",
                onClick: () => {
                  setCapping(isCapping ? void 0 : key);
                  setCapAmount("");
                },
                disabled: isPending || decimals === void 0,
                "aria-label": `Cap ${item.spenderName ?? item.spender}`,
                children: "Cap"
              }
            ),
            isCapping && /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)(import_jsx_runtime12.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                Input,
                {
                  className: "h-8 w-28",
                  placeholder: "New cap",
                  "aria-label": "New cap",
                  inputMode: "decimal",
                  autoComplete: "off",
                  value: capAmount,
                  onChange: (event) => setCapAmount(event.target.value)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(
                Button,
                {
                  type: "button",
                  size: "sm",
                  onClick: () => {
                    if (capValue === void 0) return;
                    setCapping(void 0);
                    sendApproval(item, key, capValue);
                  },
                  disabled: isPending || capValue === void 0,
                  children: "Set cap"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "text-xs empty:hidden", "aria-live": "polite", children: [
            isPending && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { className: "text-muted-foreground", children: "Waiting for confirmation\u2026" }),
            row?.status === "confirmed" && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { children: "Confirmed." }),
            row?.status === "error" && /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("p", { className: "break-words text-red-600", children: row.error })
          ] })
        ] })
      ] }, key);
    }) })
  ] }) });
}

// src/components/ApproveAndCallButton.tsx
var React9 = __toESM(require("react"));
var import_wagmi5 = require("wagmi");
var import_actions2 = require("wagmi/actions");
var import_viem6 = require("viem");
var import_jsx_runtime13 = require("react/jsx-runtime");
var approveAbi2 = (0, import_viem6.parseAbi)([
  "function approve(address spender, uint256 amount)"
]);
var allowanceAbi = (0, import_viem6.parseAbi)([
  "function allowance(address owner, address spender) view returns (uint256)"
]);
function getErrorMessage3(error) {
  const { shortMessage, message } = error ?? {};
  return shortMessage || message || "Something went wrong. Please try again.";
}
function ApproveAndCallButton({
  token,
  spender,
  amount,
  approvalAmount,
  chainId: chainIdProp,
  call,
  onExecute,
  onApproved,
  onSuccess,
  onError,
  children = "Confirm",
  approveLabel = "Approve",
  disabled,
  className
}) {
  const [step, setStep] = React9.useState("idle");
  const [error, setError] = React9.useState("");
  const config = (0, import_wagmi5.useConfig)();
  const { address: account, chainId: walletChainId } = (0, import_wagmi5.useAccount)();
  const currentChainId = (0, import_wagmi5.useChainId)();
  const chainId = chainIdProp ?? currentChainId;
  const { switchChainAsync } = (0, import_wagmi5.useSwitchChain)();
  const { writeContractAsync } = (0, import_wagmi5.useWriteContract)();
  const allowance = (0, import_wagmi5.useReadContract)({
    chainId,
    address: token,
    abi: allowanceAbi,
    functionName: "allowance",
    args: account ? [account, spender] : void 0,
    query: { enabled: !!account }
  });
  const needsApproval = allowance.data === void 0 || allowance.data < amount;
  const isBusy = step !== "idle";
  const handleClick = async () => {
    if (!account) return;
    setError("");
    if (!call && !onExecute) {
      setError("Nothing to run: provide either call or onExecute.");
      return;
    }
    try {
      if (walletChainId !== chainId) {
        setStep("switching");
        await switchChainAsync({ chainId });
      }
      const fresh = await allowance.refetch();
      if (fresh.data === void 0 || fresh.data < amount) {
        setStep("approving");
        const value = approvalAmount !== void 0 && approvalAmount > amount ? approvalAmount : amount;
        const approvalHash = await writeContractAsync({
          chainId,
          address: token,
          abi: approveAbi2,
          functionName: "approve",
          args: [spender, value]
        });
        setStep("confirming");
        const receipt = await (0, import_actions2.waitForTransactionReceipt)(config, {
          chainId,
          hash: approvalHash
        });
        if (receipt.status !== "success") {
          throw new Error("The approval transaction failed.");
        }
        await allowance.refetch();
        onApproved?.(approvalHash);
      }
      setStep("executing");
      let hash;
      if (call) {
        hash = await writeContractAsync({
          chainId,
          ...call
        });
      } else {
        await onExecute?.();
      }
      onSuccess?.(hash);
    } catch (error2) {
      setError(getErrorMessage3(error2));
      onError?.(error2);
    } finally {
      setStep("idle");
    }
  };
  const label = step === "switching" ? "Switching network\u2026" : step === "approving" ? "Approve in your wallet\u2026" : step === "confirming" ? "Confirming approval\u2026" : step === "executing" ? "Confirm in your wallet\u2026" : needsApproval ? approveLabel : children;
  return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "flex flex-col gap-2", children: [
    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
      Button,
      {
        type: "button",
        onClick: handleClick,
        disabled: disabled || !account || isBusy || allowance.isLoading,
        className,
        children: label
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
      !account && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("p", { className: "text-muted-foreground", children: "Connect your wallet to continue." }),
      error && /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("p", { className: "break-words text-red-600", children: error })
    ] })
  ] });
}

// src/components/ChainGuard.tsx
var React11 = __toESM(require("react"));
var import_lucide_react5 = require("lucide-react");
var import_wagmi7 = require("wagmi");

// src/components/TxStatus.tsx
var React10 = __toESM(require("react"));
var import_lucide_react4 = require("lucide-react");
var import_wagmi6 = require("wagmi");
var import_jsx_runtime14 = require("react/jsx-runtime");
function getWalletErrorMessage(error) {
  if (!error) return "Something went wrong. Please try again.";
  if (typeof error === "string") {
    return error.trim() || "Something went wrong. Please try again.";
  }
  const err = error;
  const cause = err.cause && typeof err.cause === "object" ? err.cause : void 0;
  const code = err.code ?? cause?.code;
  const name = err.name ?? cause?.name ?? "";
  const combinedMessage = [
    err.shortMessage,
    err.message,
    cause?.shortMessage,
    cause?.message
  ].filter(Boolean).join(" ");
  if (code === 4001 || code === "ACTION_REJECTED" || name === "UserRejectedRequestError" || /user rejected|user denied|rejected the request/i.test(combinedMessage)) {
    return "Request was rejected in your wallet.";
  }
  if (name === "InsufficientFundsError" || /insufficient funds/i.test(combinedMessage)) {
    return "Insufficient funds for this transaction and gas fees.";
  }
  if (code === 4902 || name === "SwitchChainError" || /unrecognized chain|chain .* not added/i.test(combinedMessage)) {
    return "The requested network is not available in your wallet.";
  }
  if (/nonce too low/i.test(combinedMessage)) {
    return "Transaction nonce is too low. Please try again.";
  }
  if (/replacement transaction underpriced/i.test(combinedMessage)) {
    return "Replacement transaction fee is too low.";
  }
  if (err.shortMessage) return err.shortMessage;
  if (err.message) return err.message;
  return "Something went wrong. Please try again.";
}
function formatShortHash(hash) {
  if (hash.length <= 14) return hash;
  return `${hash.slice(0, 8)}\u2026${hash.slice(-6)}`;
}
function TxStatus({
  hash,
  chainId,
  confirmations,
  explorerUrl: customExplorerUrl,
  error: externalError,
  pendingMessage = "Transaction pending. Waiting for confirmation\u2026",
  confirmedMessage = "Transaction confirmed",
  revertedMessage = "Transaction reverted",
  onConfirmed,
  onError,
  className
}) {
  const currentChainId = (0, import_wagmi6.useChainId)();
  const chains = (0, import_wagmi6.useChains)();
  const resolvedChainId = chainId ?? currentChainId;
  const receipt = (0, import_wagmi6.useWaitForTransactionReceipt)({
    hash,
    chainId,
    confirmations,
    // A reverted transaction is an error here, and retrying won't change that.
    // Failed RPC requests are already retried by viem.
    query: { retry: false }
  });
  const confirmedNotifiedRef = React10.useRef(void 0);
  const errorNotifiedRef = React10.useRef(void 0);
  const isRevertedReceipt = receipt.data?.status === "reverted";
  const isConfirmed = Boolean(hash) && receipt.isSuccess && !isRevertedReceipt && Boolean(receipt.data);
  const isFailed = Boolean(externalError) || isRevertedReceipt || Boolean(hash) && receipt.isError;
  const isPending = Boolean(hash) && !isConfirmed && !isFailed;
  React10.useEffect(() => {
    if (isConfirmed && receipt.data && confirmedNotifiedRef.current !== receipt.data.transactionHash) {
      confirmedNotifiedRef.current = receipt.data.transactionHash;
      onConfirmed?.({
        blockNumber: receipt.data.blockNumber,
        gasUsed: receipt.data.gasUsed,
        transactionHash: receipt.data.transactionHash,
        status: receipt.data.status
      });
    }
  }, [isConfirmed, receipt.data, onConfirmed]);
  React10.useEffect(() => {
    const activeError = receipt.error ?? (isRevertedReceipt ? new Error("Transaction reverted") : void 0);
    if (activeError && errorNotifiedRef.current !== activeError) {
      errorNotifiedRef.current = activeError;
      onError?.(
        activeError instanceof Error ? activeError : new Error(getWalletErrorMessage(activeError))
      );
    }
  }, [receipt.error, isRevertedReceipt, onError]);
  if (!hash && !externalError) {
    return null;
  }
  const resolvedExplorerBase = customExplorerUrl ?? chains.find((c) => c.id === resolvedChainId)?.blockExplorers?.default.url;
  const txExplorerHref = hash && resolvedExplorerBase ? `${resolvedExplorerBase.replace(/\/+$/, "")}/tx/${hash}` : void 0;
  const errorDetail = externalError ? getWalletErrorMessage(externalError) : receipt.error ? getWalletErrorMessage(receipt.error) : void 0;
  const variantClasses = isConfirmed ? "border-emerald-500/40 bg-emerald-500/5 text-foreground" : isFailed ? "border-red-500/40 bg-red-500/5 text-foreground" : "border-border bg-card text-card-foreground";
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
    "div",
    {
      role: isFailed ? "alert" : "status",
      "aria-live": "polite",
      className: cn(
        "flex flex-col gap-2 rounded-lg border p-4 text-sm shadow-sm",
        variantClasses,
        className
      ),
      children: /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "flex items-start gap-2.5", children: [
        isPending && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
          import_lucide_react4.Loader2,
          {
            className: "mt-0.5 h-4 w-4 shrink-0 animate-spin text-muted-foreground",
            "aria-hidden": true
          }
        ),
        isConfirmed && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
          import_lucide_react4.CheckCircle2,
          {
            className: "mt-0.5 h-4 w-4 shrink-0 text-emerald-600",
            "aria-hidden": true
          }
        ),
        isFailed && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
          import_lucide_react4.XCircle,
          {
            className: "mt-0.5 h-4 w-4 shrink-0 text-red-600",
            "aria-hidden": true
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "min-w-0 flex-1 space-y-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: "font-medium leading-snug", children: isConfirmed ? confirmedMessage : isFailed ? externalError ? "Transaction failed" : revertedMessage : pendingMessage }),
          isFailed && errorDetail && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { className: "break-words text-xs text-red-600", children: errorDetail }),
          isConfirmed && receipt.data && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("dl", { className: "flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground", children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "flex items-center gap-1", children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("dt", { children: "Block:" }),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("dd", { className: "font-mono text-foreground", children: [
                "#",
                receipt.data.blockNumber.toString()
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "flex items-center gap-1", children: [
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("dt", { children: "Gas used:" }),
              /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("dd", { className: "font-mono text-foreground", children: receipt.data.gasUsed.toLocaleString("en-US") })
            ] })
          ] }),
          hash && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs text-muted-foreground", children: [
            /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { className: "font-mono", title: hash, children: formatShortHash(hash) }),
            txExplorerHref && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
              "a",
              {
                href: txExplorerHref,
                target: "_blank",
                rel: "noopener noreferrer",
                className: "inline-flex items-center gap-1 text-blue-500 underline underline-offset-2 hover:text-blue-600",
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("span", { children: "View on explorer" }),
                  /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_lucide_react4.ExternalLink, { className: "h-3 w-3", "aria-hidden": true })
                ]
              }
            )
          ] })
        ] })
      ] })
    }
  );
}

// src/components/ChainGuard.tsx
var import_jsx_runtime15 = require("react/jsx-runtime");
function ChainGuard({
  children,
  chainId,
  allowedChainIds,
  requireConnection = true,
  title,
  description,
  disconnectedFallback,
  fallback,
  onSwitchSuccess,
  onSwitchError,
  className
}) {
  const { address, isConnected, status, chainId: walletChainId } = (0, import_wagmi7.useAccount)();
  const configChains = (0, import_wagmi7.useChains)();
  const { switchChainAsync, isPending: isSwitchPending } = (0, import_wagmi7.useSwitchChain)();
  const [switchingChainId, setSwitchingChainId] = React11.useState(
    null
  );
  const [error, setError] = React11.useState("");
  const walletConnected = Boolean(isConnected || address);
  const effectiveAllowedIds = React11.useMemo(() => {
    const explicit = [];
    if (chainId !== void 0) explicit.push(chainId);
    if (allowedChainIds) {
      for (const id of allowedChainIds) {
        if (!explicit.includes(id)) explicit.push(id);
      }
    }
    if (explicit.length > 0) return explicit;
    return configChains.map((c) => c.id);
  }, [chainId, allowedChainIds, configChains]);
  const targetChains = React11.useMemo(
    () => effectiveAllowedIds.map((id) => {
      const match = configChains.find((c) => c.id === id);
      return { id, name: match?.name ?? `Chain ${id}` };
    }),
    [effectiveAllowedIds, configChains]
  );
  const isOnAllowedChain = walletChainId !== void 0 && effectiveAllowedIds.includes(walletChainId);
  const isPending = isSwitchPending || switchingChainId !== null;
  const handleSwitchChain = React11.useCallback(
    async (targetId) => {
      setError("");
      setSwitchingChainId(targetId);
      try {
        await switchChainAsync({ chainId: targetId });
        onSwitchSuccess?.(targetId);
      } catch (err) {
        const message = getWalletErrorMessage(err);
        setError(message);
        onSwitchError?.(err instanceof Error ? err : new Error(message));
      } finally {
        setSwitchingChainId(null);
      }
    },
    [switchChainAsync, onSwitchSuccess, onSwitchError]
  );
  React11.useEffect(() => {
    if (isOnAllowedChain) {
      setError("");
    }
  }, [isOnAllowedChain]);
  if (walletConnected && isOnAllowedChain) {
    return /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_jsx_runtime15.Fragment, { children });
  }
  if (!walletConnected && !requireConnection) {
    return /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_jsx_runtime15.Fragment, { children });
  }
  if (status === "reconnecting") {
    return /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(
      "div",
      {
        role: "status",
        "aria-live": "polite",
        className: cn(
          "flex items-center gap-2 rounded-lg border bg-card p-4 text-sm text-muted-foreground shadow-sm",
          className
        ),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react5.Loader2, { className: "h-4 w-4 shrink-0 animate-spin", "aria-hidden": true }),
          /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("span", { children: "Reconnecting wallet\u2026" })
        ]
      }
    );
  }
  if (!walletConnected && disconnectedFallback !== void 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_jsx_runtime15.Fragment, { children: disconnectedFallback });
  }
  const fallbackState = {
    isConnected: walletConnected,
    currentChainId: walletChainId,
    targetChains,
    switchChain: handleSwitchChain,
    isPending,
    switchingChainId,
    error
  };
  if (fallback !== void 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_jsx_runtime15.Fragment, { children: typeof fallback === "function" ? fallback(fallbackState) : fallback });
  }
  const defaultTitle = !walletConnected ? "Connect your wallet" : "Wrong network";
  const defaultDescription = !walletConnected ? "Connect your wallet to continue." : targetChains.length === 1 ? `Switch to ${targetChains[0].name} to continue.` : targetChains.length > 1 ? "Switch to a supported network to continue." : "No supported network is configured.";
  return /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(
    "div",
    {
      role: "status",
      "aria-live": "polite",
      className: cn(
        "flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "flex items-start gap-2.5", children: [
          !walletConnected ? /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(
            import_lucide_react5.Wallet,
            {
              className: "mt-0.5 h-5 w-5 shrink-0 text-muted-foreground",
              "aria-hidden": true
            }
          ) : /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(
            import_lucide_react5.AlertTriangle,
            {
              className: "mt-0.5 h-5 w-5 shrink-0 text-amber-500",
              "aria-hidden": true
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "space-y-1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("h3", { className: "text-sm font-semibold leading-none", children: title ?? defaultTitle }),
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("p", { className: "text-sm text-muted-foreground", children: description ?? defaultDescription })
          ] })
        ] }),
        walletConnected && targetChains.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("div", { className: "flex flex-wrap gap-2", children: targetChains.map((target) => {
          const isTargetSwitching = switchingChainId === target.id;
          return /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(
            Button,
            {
              type: "button",
              size: "sm",
              onClick: () => handleSwitchChain(target.id),
              disabled: isPending,
              className: "gap-2",
              children: [
                isTargetSwitching && /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react5.Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": true }),
                isTargetSwitching ? `Switching to ${target.name}\u2026` : `Switch to ${target.name}`
              ]
            },
            target.id
          );
        }) }),
        error && /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("p", { role: "alert", className: "break-words text-sm text-red-600", children: error })
      ]
    }
  );
}

// src/components/CryptoCheckout.tsx
var React12 = __toESM(require("react"));
var import_wagmi8 = require("wagmi");
var import_viem7 = require("viem");
var import_jsx_runtime16 = require("react/jsx-runtime");
var transferAbi2 = (0, import_viem7.parseAbi)(["function transfer(address to, uint256 amount)"]);
var chainLogos2 = {
  1: EthereumLogo,
  10: OptimismLogo,
  137: PolygonLogo,
  8453: BaseLogo
};
var chainShadows2 = {
  1: "shadow-gray-600",
  10: "shadow-red-600",
  137: "shadow-violet-600",
  8453: "shadow-blue-600"
};
function getErrorMessage4(error) {
  const { shortMessage, message } = error;
  return shortMessage || message || "Something went wrong. Please try again.";
}
function formatPrice(price) {
  if (price === void 0 || !Number.isFinite(price) || price <= 0) return;
  const fixed = price.toFixed(18);
  return /^\d+\.\d+$/.test(fixed) ? fixed : void 0;
}
function usdToTokenAmount(usd, price, decimals) {
  const usdValue = parseAmount(usd, 18);
  const priceString = formatPrice(price);
  if (!usdValue || !priceString) return void 0;
  const priceValue = (0, import_viem7.parseUnits)(priceString, 18);
  if (priceValue <= 0n) return void 0;
  const numerator = usdValue * 10n ** BigInt(decimals);
  const value = (numerator + priceValue - 1n) / priceValue;
  return value > 0n ? value : void 0;
}
function getPaymentUri({
  recipient,
  chainId,
  currency,
  amount
}) {
  return currency.address ? `ethereum:${currency.address}@${chainId}/transfer?address=${recipient}&uint256=${amount}` : `ethereum:${recipient}@${chainId}?value=${amount}`;
}
function CryptoCheckout({
  recipient,
  amount,
  denomination = "token",
  tokenPrices,
  title = "Checkout",
  description,
  chains: chainIds,
  currencies: offeredCurrencies = defaultCurrencies,
  onSuccess,
  onError,
  trigger,
  className
}) {
  const uriId = React12.useId();
  const [currencyId, setCurrencyId] = React12.useState("");
  const [isSending, setIsSending] = React12.useState(false);
  const [error, setError] = React12.useState("");
  const [copied, setCopied] = React12.useState(false);
  const [payment, setPayment] = React12.useState();
  const { address: account, chainId: walletChainId } = (0, import_wagmi8.useAccount)();
  const currentChainId = (0, import_wagmi8.useChainId)();
  const configChains = (0, import_wagmi8.useChains)();
  const { switchChainAsync } = (0, import_wagmi8.useSwitchChain)();
  const { sendTransactionAsync } = (0, import_wagmi8.useSendTransaction)();
  const { writeContractAsync } = (0, import_wagmi8.useWriteContract)();
  const receipt = (0, import_wagmi8.useWaitForTransactionReceipt)({
    hash: payment?.hash,
    chainId: payment?.chainId,
    // A reverted transaction is an error here, and retrying won't change that.
    // Failed RPC requests are already retried by viem.
    query: { retry: false }
  });
  const isUsd = denomination === "usd";
  const chains = chainIds ? chainIds.flatMap((id) => configChains.find((c) => c.id === id) ?? []) : configChains;
  const chain = chains.find(({ id }) => id === currentChainId) ?? chains[0];
  const getValue = (currency2) => isUsd ? usdToTokenAmount(amount, tokenPrices?.[currency2.symbol], currency2.decimals) : parseAmount(amount, currency2.decimals);
  const currencies = (chain ? getChainCurrencies(chain, offeredCurrencies) : []).filter((currency2) => !isUsd || getValue(currency2) !== void 0);
  const currency = currencies.length === 1 ? currencies[0] : currencies.find(({ id }) => id === currencyId);
  const value = currency && getValue(currency);
  const isRecipientValid = (0, import_viem7.isAddress)(recipient) && recipient !== import_viem7.zeroAddress;
  const isAmountValid = isUsd ? parseAmount(amount, 18) !== void 0 : parseAmount(amount, 255) !== void 0;
  const paymentUri = isRecipientValid && chain && currency && value ? getPaymentUri({ recipient, chainId: chain.id, currency, amount: value }) : void 0;
  const explorerUrl = configChains.find(({ id }) => id === payment?.chainId)?.blockExplorers?.default.url;
  const isPaid = Boolean(payment) && !receipt.isError;
  const priceLabel = isUsd ? `$${amount}` : currency ? `${amount} ${currency.symbol}` : amount;
  let hint = "";
  if (!isRecipientValid) {
    hint = "Checkout is unavailable: the recipient address is not valid.";
  } else if (!isAmountValid) {
    hint = "Checkout is unavailable: the payment amount is not valid.";
  } else if (!currencies.length) {
    hint = chain ? `There are no currencies to pay with on ${chain.name}.` : "Checkout is unavailable: no supported chain is configured.";
  } else if (currency && !value) {
    hint = `${currency.symbol} can't represent this amount exactly.`;
  } else if (!account) {
    hint = "Connect your wallet to pay.";
  }
  const onSuccessRef = React12.useRef(onSuccess);
  onSuccessRef.current = onSuccess;
  const onErrorRef = React12.useRef(onError);
  onErrorRef.current = onError;
  const reportedHash = React12.useRef(void 0);
  React12.useEffect(() => {
    if (!payment || reportedHash.current === payment.hash) return;
    if (receipt.isSuccess) {
      reportedHash.current = payment.hash;
      onSuccessRef.current?.(payment);
    } else if (receipt.isError) {
      reportedHash.current = payment.hash;
      onErrorRef.current?.(receipt.error);
    }
  }, [payment, receipt.isSuccess, receipt.isError, receipt.error]);
  React12.useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2e3);
    return () => clearTimeout(timeout);
  }, [copied]);
  const handleCopy = async () => {
    if (!paymentUri) return;
    setError("");
    try {
      await navigator.clipboard.writeText(paymentUri);
      setCopied(true);
    } catch {
      setError("Could not copy the payment link. Copy it manually instead.");
    }
  };
  const handleSwitchChain = async (id) => {
    setError("");
    try {
      await switchChainAsync({ chainId: id });
    } catch (error2) {
      setError(getErrorMessage4(error2));
    }
  };
  const handlePay = async () => {
    if (!isRecipientValid || !chain || !currency || !value || isPaid) return;
    const chainId = chain.id;
    setError("");
    setPayment(void 0);
    setIsSending(true);
    try {
      if (walletChainId !== chainId) await switchChainAsync({ chainId });
      const hash = currency.address ? await writeContractAsync({
        chainId,
        address: currency.address,
        abi: transferAbi2,
        functionName: "transfer",
        args: [recipient, value]
      }) : await sendTransactionAsync({ chainId, to: recipient, value });
      setPayment({ hash, chainId, currency, amount: value });
    } catch (error2) {
      setError(getErrorMessage4(error2));
      onErrorRef.current?.(error2);
    } finally {
      setIsSending(false);
    }
  };
  const isBusy = isSending || isPaid;
  return /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(Drawer, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(DrawerTrigger, { asChild: true, children: trigger ?? /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
      Button,
      {
        type: "button",
        size: "sm",
        className: cn("flex items-center gap-2", className),
        children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("span", { children: "Pay with crypto" })
      }
    ) }),
    /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(DrawerContent, { className: "max-h-[90dvh]", children: /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "mx-auto w-full max-w-sm overflow-y-auto", children: [
      /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(DrawerHeader, { className: "space-y-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(DrawerTitle, { children: title }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(DrawerDescription, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { children: description ?? (isUsd ? `Total: ${priceLabel}` : `Amount due: ${priceLabel}`) }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex flex-col gap-6 p-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("h3", { className: "text-lg font-semibold", children: "Select Chain" }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { className: "flex flex-wrap gap-2", children: chains.map(({ id, name }) => {
          const Logo = chainLogos2[id];
          const isSelected = id === chain?.id;
          return /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
            Button,
            {
              type: "button",
              onClick: () => handleSwitchChain(id),
              disabled: isBusy,
              size: "sm",
              "aria-pressed": isSelected,
              className: cn(
                "h-8 gap-2 border",
                isSelected && "border-primary bg-accent shadow-md",
                isSelected && chainShadows2[id]
              ),
              variant: isSelected ? "outline" : "secondary",
              children: [
                Logo && /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(Logo, { className: "h-5 w-5", "aria-hidden": true }),
                name
              ]
            },
            id
          );
        }) }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
          Select,
          {
            value: currency?.id ?? "",
            onValueChange: setCurrencyId,
            disabled: isBusy,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(SelectTrigger, { className: "w-full", "aria-label": "Currency", children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(SelectValue, { placeholder: "Currency" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(SelectContent, { children: currencies.map(({ id, name, symbol }) => /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(SelectItem, { value: id, children: [
                name,
                " (",
                symbol,
                ")"
              ] }, id)) })
            ]
          }
        ),
        currency && value && /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex flex-col gap-1 rounded-md border p-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("span", { className: "text-sm text-muted-foreground", children: "You pay" }),
          /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(
            "span",
            {
              className: "text-2xl font-semibold",
              "data-testid": "checkout-amount",
              children: [
                (0, import_viem7.formatUnits)(value, currency.decimals),
                " ",
                currency.symbol
              ]
            }
          ),
          isUsd && /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("span", { className: "text-sm text-muted-foreground", children: [
            "\u2248 ",
            priceLabel,
            " USD"
          ] })
        ] }),
        paymentUri && /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("label", { htmlFor: uriId, className: "text-sm font-medium", children: "Payment link" }),
          /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
              "input",
              {
                id: uriId,
                readOnly: true,
                value: paymentUri,
                onFocus: (event) => event.target.select(),
                className: "flex h-10 w-full min-w-0 rounded-md border border-input bg-muted px-3 py-2 font-mono text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
              Button,
              {
                type: "button",
                variant: "outline",
                onClick: handleCopy,
                className: "shrink-0",
                children: copied ? "Copied!" : "Copy"
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("p", { className: "text-xs text-muted-foreground", children: "Open it in a wallet app to pay from another device." })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
          hint && /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("p", { className: "text-muted-foreground", children: hint }),
          error && /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("p", { className: "break-words text-red-600", children: error }),
          payment && /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("p", { children: [
            receipt.isSuccess ? "Payment confirmed. Thank you!" : receipt.isError ? "Your payment failed or could not be confirmed." : "Payment sent. Waiting for confirmation\u2026",
            " ",
            explorerUrl && /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
              "a",
              {
                href: `${explorerUrl}/tx/${payment.hash}`,
                target: "_blank",
                rel: "noopener noreferrer",
                className: "text-blue-500 underline",
                children: "View transaction"
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(DrawerFooter, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
          Button,
          {
            type: "button",
            onClick: handlePay,
            disabled: !isRecipientValid || !account || !value || isBusy,
            children: isSending ? "Confirm in your wallet\u2026" : receipt.isSuccess ? "Paid" : isPaid ? "Confirming\u2026" : currency && value ? `Pay ${(0, import_viem7.formatUnits)(value, currency.decimals)} ${currency.symbol}` : "Pay"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(DrawerClose, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(Button, { type: "button", variant: "outline", children: payment ? "Close" : "Cancel" }) })
      ] })
    ] }) })
  ] });
}

// src/components/GasFeePreview.tsx
var import_lucide_react6 = require("lucide-react");
var import_wagmi9 = require("wagmi");
var import_viem8 = require("viem");
var import_jsx_runtime17 = require("react/jsx-runtime");
function formatNativeFee(wei, decimals, symbol) {
  if (wei === 0n) return `0 ${symbol}`;
  const raw = (0, import_viem8.formatUnits)(wei, decimals);
  const numeric = Number(raw);
  if (!Number.isFinite(numeric)) return `${raw} ${symbol}`;
  if (numeric > 0 && numeric < 1e-6) {
    return `< 0.000001 ${symbol}`;
  }
  const fixed = numeric.toFixed(6).replace(/\.?0+$/, "");
  return `${fixed} ${symbol}`;
}
function formatUsdFee(wei, decimals, usdPrice) {
  const nativeAmount = Number((0, import_viem8.formatUnits)(wei, decimals));
  const usd = nativeAmount * usdPrice;
  if (!Number.isFinite(usd) || usd < 0) return "";
  if (usd > 0 && usd < 0.01) return "< $0.01";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(usd);
}
function GasFeePreview({
  to,
  data,
  value,
  chainId,
  account: accountOverride,
  nativeTokenUsdPrice,
  enabled = true,
  label = "Estimated network fee",
  showGasUnits = false,
  showRefresh = true,
  className
}) {
  const { address: connectedAccount } = (0, import_wagmi9.useAccount)();
  const currentChainId = (0, import_wagmi9.useChainId)();
  const chains = (0, import_wagmi9.useChains)();
  const resolvedChainId = chainId ?? currentChainId;
  const resolvedAccount = accountOverride ?? connectedAccount;
  const hasRequest = enabled && Boolean(to || data);
  const isQueryEnabled = hasRequest && Boolean(resolvedAccount);
  const gasEstimate = (0, import_wagmi9.useEstimateGas)({
    to,
    data,
    value,
    chainId: resolvedChainId,
    account: resolvedAccount,
    query: {
      enabled: isQueryEnabled,
      retry: false
    }
  });
  const feeEstimate = (0, import_wagmi9.useEstimateFeesPerGas)({
    chainId: resolvedChainId,
    query: {
      enabled: isQueryEnabled,
      retry: false
    }
  });
  const isEip1559Unsupported = feeEstimate.isError && (feeEstimate.error?.name === "Eip1559FeesNotSupportedError" || /eip-1559/i.test(feeEstimate.error?.message ?? ""));
  const legacyFeeEstimate = (0, import_wagmi9.useEstimateFeesPerGas)({
    chainId: resolvedChainId,
    type: "legacy",
    query: {
      enabled: isQueryEnabled && isEip1559Unsupported,
      retry: false
    }
  });
  if (!hasRequest) {
    return null;
  }
  const chain = chains.find((c) => c.id === resolvedChainId);
  const symbol = chain?.nativeCurrency.symbol ?? "ETH";
  const decimals = chain?.nativeCurrency.decimals ?? 18;
  const gasUnits = gasEstimate.data;
  const feePerGas = feeEstimate.data?.maxFeePerGas ?? feeEstimate.data?.gasPrice ?? legacyFeeEstimate.data?.gasPrice;
  const totalFeeWei = gasUnits !== void 0 && feePerGas !== void 0 ? gasUnits * feePerGas : void 0;
  const isLoading = totalFeeWei === void 0 && (gasEstimate.isLoading || feeEstimate.isLoading || isEip1559Unsupported && legacyFeeEstimate.isLoading);
  const isRefreshing = gasEstimate.isFetching || feeEstimate.isFetching || legacyFeeEstimate.isFetching;
  const activeError = gasEstimate.error ?? (isEip1559Unsupported ? legacyFeeEstimate.error : feeEstimate.error);
  const isError = !isLoading && Boolean(activeError);
  const showUsd = totalFeeWei !== void 0 && nativeTokenUsdPrice !== void 0 && Number.isFinite(nativeTokenUsdPrice) && nativeTokenUsdPrice > 0;
  const handleRefresh = () => {
    void gasEstimate.refetch();
    void feeEstimate.refetch();
    if (isEip1559Unsupported) {
      void legacyFeeEstimate.refetch();
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
    "div",
    {
      role: isError ? "alert" : "status",
      "aria-live": "polite",
      className: cn(
        "flex flex-col gap-1.5 rounded-lg border bg-card px-3.5 py-2.5 text-sm text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex items-center gap-1.5 text-muted-foreground", children: [
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react6.Fuel, { className: "h-4 w-4 shrink-0", "aria-hidden": true }),
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { children: label })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex items-center gap-1.5", children: [
            !resolvedAccount && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "text-xs text-muted-foreground", children: "Connect wallet to estimate" }),
            resolvedAccount && isLoading && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("span", { className: "inline-flex items-center gap-1.5 text-xs text-muted-foreground", children: [
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react6.Loader2, { className: "h-3.5 w-3.5 animate-spin", "aria-hidden": true }),
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { children: "Estimating\u2026" })
            ] }),
            resolvedAccount && !isLoading && !isError && totalFeeWei !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex items-baseline gap-1.5 font-medium", children: [
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "font-mono", children: formatNativeFee(totalFeeWei, decimals, symbol) }),
              showUsd && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("span", { className: "text-xs font-normal text-muted-foreground", children: [
                "(~",
                formatUsdFee(totalFeeWei, decimals, nativeTokenUsdPrice),
                ")"
              ] })
            ] }),
            showRefresh && resolvedAccount && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
              Button,
              {
                type: "button",
                variant: "ghost",
                size: "icon",
                onClick: handleRefresh,
                disabled: isRefreshing,
                "aria-label": "Refresh gas estimate",
                className: "h-7 w-7",
                children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                  import_lucide_react6.RefreshCw,
                  {
                    className: cn("h-3.5 w-3.5", isRefreshing && "animate-spin"),
                    "aria-hidden": true
                  }
                )
              }
            )
          ] })
        ] }),
        !isLoading && !isError && showGasUnits && gasUnits !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("p", { className: "text-xs text-muted-foreground", children: [
          "Gas limit: ",
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "font-mono", children: gasUnits.toLocaleString("en-US") }),
          " gas"
        ] }),
        isError && activeError && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex items-start gap-1.5 text-xs text-red-600", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react6.AlertCircle, { className: "mt-0.5 h-3.5 w-3.5 shrink-0", "aria-hidden": true }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("p", { className: "break-words", children: [
            "Unable to estimate fee: ",
            getWalletErrorMessage(activeError)
          ] })
        ] })
      ]
    }
  );
}

// src/components/SiweButton.tsx
var React13 = __toESM(require("react"));
var import_lucide_react7 = require("lucide-react");
var import_viem9 = require("viem");
var import_wagmi10 = require("wagmi");
var import_jsx_runtime18 = require("react/jsx-runtime");
function toIsoTimestamp(value) {
  return value instanceof Date ? value.toISOString() : value;
}
function getErrorMessage5(error) {
  if (error && typeof error === "object") {
    const { shortMessage, message } = error;
    if (shortMessage) return shortMessage;
    if (message) return message;
  }
  return "Something went wrong. Please try again.";
}
function truncateAddress3(address) {
  return `${address.slice(0, 6)}\u2026${address.slice(-4)}`;
}
function formatSiweMessage(params) {
  const {
    scheme,
    domain,
    address,
    statement,
    uri,
    version = "1",
    chainId,
    nonce,
    issuedAt = /* @__PURE__ */ new Date(),
    expirationTime,
    notBefore,
    requestId,
    resources
  } = params;
  if (!domain || !domain.trim()) {
    throw new Error("SIWE domain is required.");
  }
  if (!(0, import_viem9.isAddress)(address, { strict: false })) {
    throw new Error("SIWE address must be a valid Ethereum address.");
  }
  if (!uri || !uri.trim()) {
    throw new Error("SIWE uri is required.");
  }
  if (!Number.isInteger(chainId) || chainId <= 0) {
    throw new Error("SIWE chainId must be a positive integer.");
  }
  if (!/^[a-zA-Z0-9]{8,}$/.test(nonce)) {
    throw new Error(
      "SIWE nonce must be at least 8 alphanumeric characters."
    );
  }
  if (statement !== void 0 && /[\r\n]/.test(statement)) {
    throw new Error("SIWE statement must not contain newlines.");
  }
  const checksummedAddress = (0, import_viem9.getAddress)(address);
  const headerPrefix = scheme ? `${scheme}://${domain}` : domain;
  const header = `${headerPrefix} wants you to sign in with your Ethereum account:
${checksummedAddress}`;
  const bodyLines = [
    `URI: ${uri}`,
    `Version: ${version}`,
    `Chain ID: ${chainId}`,
    `Nonce: ${nonce}`,
    `Issued At: ${toIsoTimestamp(issuedAt)}`
  ];
  if (expirationTime !== void 0) {
    bodyLines.push(`Expiration Time: ${toIsoTimestamp(expirationTime)}`);
  }
  if (notBefore !== void 0) {
    bodyLines.push(`Not Before: ${toIsoTimestamp(notBefore)}`);
  }
  if (requestId !== void 0) {
    bodyLines.push(`Request ID: ${requestId}`);
  }
  if (resources && resources.length > 0) {
    bodyLines.push("Resources:");
    for (const resource of resources) {
      bodyLines.push(`- ${resource}`);
    }
  }
  const statementSection = statement ? `

${statement}

` : "\n\n\n";
  return `${header}${statementSection}${bodyLines.join("\n")}`;
}
function SiweButton({
  getNonce,
  nonce,
  verify,
  domain,
  uri,
  scheme,
  statement,
  chainId,
  expirationTime,
  notBefore,
  requestId,
  resources,
  signedIn: controlledSignedIn,
  onSignIn,
  onSignOut,
  onError,
  signInLabel = "Sign in with Ethereum",
  signOutLabel = "Sign out",
  disconnectedLabel = "Connect wallet to sign in",
  variant = "default",
  size = "default",
  disabled = false,
  className,
  buttonClassName
}) {
  const { address, isConnected, chainId: walletChainId } = (0, import_wagmi10.useAccount)();
  const currentChainId = (0, import_wagmi10.useChainId)();
  const { signMessageAsync } = (0, import_wagmi10.useSignMessage)();
  const [internalSignedIn, setInternalSignedIn] = React13.useState(false);
  const [signedInAddress, setSignedInAddress] = React13.useState(
    null
  );
  const [isBusy, setIsBusy] = React13.useState(false);
  const [error, setError] = React13.useState("");
  const isControlled = controlledSignedIn !== void 0;
  const isSignedIn = isControlled ? controlledSignedIn : internalSignedIn;
  React13.useEffect(() => {
    if (isControlled) return;
    if (!isConnected || !address || signedInAddress && address.toLowerCase() !== signedInAddress.toLowerCase()) {
      setInternalSignedIn(false);
      setSignedInAddress(null);
    }
  }, [address, isConnected, isControlled, signedInAddress]);
  const handleSignIn = async () => {
    if (!address || !isConnected || isBusy) return;
    setError("");
    setIsBusy(true);
    try {
      const resolvedNonce = getNonce ? await getNonce() : nonce;
      if (!resolvedNonce) {
        throw new Error("A nonce or getNonce callback is required.");
      }
      const resolvedDomain = domain ?? (typeof window !== "undefined" && window.location.host ? window.location.host : "localhost");
      const resolvedUri = uri ?? (typeof window !== "undefined" && window.location.origin ? window.location.origin : "https://localhost");
      const resolvedChainId = chainId ?? walletChainId ?? currentChainId ?? 1;
      const checksummedAddress = (0, import_viem9.getAddress)(address);
      const message = formatSiweMessage({
        scheme,
        domain: resolvedDomain,
        address: checksummedAddress,
        statement,
        uri: resolvedUri,
        chainId: resolvedChainId,
        nonce: resolvedNonce,
        expirationTime,
        notBefore,
        requestId,
        resources
      });
      const signature = await signMessageAsync({ message });
      const result = {
        message,
        signature,
        address: checksummedAddress
      };
      const verified = await verify(result);
      if (verified === false) {
        throw new Error("Signature verification failed.");
      }
      if (!isControlled) {
        setInternalSignedIn(true);
        setSignedInAddress(checksummedAddress);
      }
      onSignIn?.(result);
    } catch (err) {
      const message = getErrorMessage5(err);
      setError(message);
      onError?.(err instanceof Error ? err : new Error(message));
    } finally {
      setIsBusy(false);
    }
  };
  const handleSignOut = async () => {
    if (isBusy) return;
    setError("");
    setIsBusy(true);
    try {
      await onSignOut?.();
      if (!isControlled) {
        setInternalSignedIn(false);
        setSignedInAddress(null);
      }
    } catch (err) {
      const message = getErrorMessage5(err);
      setError(message);
      onError?.(err instanceof Error ? err : new Error(message));
    } finally {
      setIsBusy(false);
    }
  };
  if (!isConnected || !address) {
    return /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: cn("inline-flex flex-col gap-1.5", className), children: /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
      Button,
      {
        type: "button",
        variant,
        size,
        disabled: true,
        className: buttonClassName,
        children: disconnectedLabel
      }
    ) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: cn("inline-flex flex-col gap-1.5", className), children: [
    isSignedIn ? /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("div", { className: "inline-flex items-center gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)("span", { className: "inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400", children: [
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react7.ShieldCheck, { className: "h-4 w-4", "aria-hidden": true }),
        /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { className: "font-mono", title: (0, import_viem9.getAddress)(address), children: truncateAddress3((0, import_viem9.getAddress)(address)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(
        Button,
        {
          type: "button",
          variant: "outline",
          size,
          onClick: handleSignOut,
          disabled: disabled || isBusy,
          className: cn("gap-1.5", buttonClassName),
          children: [
            isBusy ? /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react7.Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": true }) : /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react7.LogOut, { className: "h-4 w-4", "aria-hidden": true }),
            /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { children: signOutLabel })
          ]
        }
      )
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime18.jsxs)(
      Button,
      {
        type: "button",
        variant,
        size,
        onClick: handleSignIn,
        disabled: disabled || isBusy,
        className: cn("gap-2", buttonClassName),
        children: [
          isBusy && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(import_lucide_react7.Loader2, { className: "h-4 w-4 animate-spin", "aria-hidden": true }),
          /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("span", { children: isBusy ? "Signing in\u2026" : signInLabel })
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: error && /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("p", { role: "alert", className: "break-words text-red-600", children: error }) })
  ] });
}

// src/components/SplitPaymentDrawer.tsx
var React14 = __toESM(require("react"));
var import_wagmi11 = require("wagmi");
var import_actions3 = require("wagmi/actions");
var import_viem10 = require("viem");
var import_jsx_runtime19 = require("react/jsx-runtime");
var transferAbi3 = (0, import_viem10.parseAbi)(["function transfer(address to, uint256 amount)"]);
var chainLogos3 = {
  1: EthereumLogo,
  10: OptimismLogo,
  137: PolygonLogo,
  8453: BaseLogo
};
var chainShadows3 = {
  1: "shadow-gray-600",
  10: "shadow-red-600",
  137: "shadow-violet-600",
  8453: "shadow-blue-600"
};
function getErrorMessage6(error) {
  const { shortMessage, message } = error;
  return shortMessage || message || "Something went wrong. Please try again.";
}
var TOTAL_BPS = 1e4;
function getSplitBps(recipients, shareUnit = "percent") {
  if (!recipients.length) return { error: "Add at least one recipient." };
  const bps = [];
  for (const [index, { address, share }] of recipients.entries()) {
    const name = `Recipient ${index + 1}`;
    if (!(0, import_viem10.isAddress)(address) || address === import_viem10.zeroAddress) {
      return { error: `${name} has an invalid address.` };
    }
    const value = shareUnit === "percent" ? share * 100 : share;
    const rounded = Math.round(value);
    if (!Number.isFinite(value) || Math.abs(value - rounded) > 1e-6) {
      return {
        error: shareUnit === "percent" ? `${name}'s share can have at most 2 decimal places.` : `${name}'s share has to be a whole number of basis points.`
      };
    }
    if (rounded <= 0) return { error: `${name}'s share has to be above 0.` };
    bps.push(rounded);
  }
  const sum = bps.reduce((a, b) => a + b, 0);
  if (sum !== TOTAL_BPS) {
    return {
      error: `Shares have to add up to 100%, not ${formatBps(sum)}.`
    };
  }
  return { bps };
}
function splitAmount(total, bps) {
  const amounts = bps.map(
    (share) => total * BigInt(share) / BigInt(TOTAL_BPS)
  );
  const rest = total - amounts.reduce((a, b) => a + b, 0n);
  if (amounts.length) amounts[amounts.length - 1] += rest;
  return amounts;
}
function formatBps(bps) {
  return `${bps / 100}%`;
}
function shortenAddress(address) {
  return `${address.slice(0, 6)}\u2026${address.slice(-4)}`;
}
var statusLabels = {
  idle: "",
  signing: "Confirm in your wallet\u2026",
  pending: "Pending\u2026",
  confirmed: "Confirmed",
  failed: "Failed"
};
var statusClasses = {
  idle: "",
  signing: "text-muted-foreground",
  pending: "text-muted-foreground",
  confirmed: "text-green-600",
  failed: "text-red-600"
};
function SplitPaymentDrawer({
  recipients,
  shareUnit = "percent",
  amount: fixedAmount,
  title = "Split payment",
  description = "Send one payment, split between several recipients.",
  chains: chainIds,
  currencies: offeredCurrencies = defaultCurrencies,
  onSuccess,
  trigger,
  className
}) {
  const amountId = React14.useId();
  const [enteredAmount, setEnteredAmount] = React14.useState("");
  const [currencyId, setCurrencyId] = React14.useState("");
  const [isSending, setIsSending] = React14.useState(false);
  const [error, setError] = React14.useState("");
  const [run, setRun] = React14.useState();
  const [transfers, setTransfers] = React14.useState([]);
  const config = (0, import_wagmi11.useConfig)();
  const { address: account, chainId: walletChainId } = (0, import_wagmi11.useAccount)();
  const currentChainId = (0, import_wagmi11.useChainId)();
  const configChains = (0, import_wagmi11.useChains)();
  const { switchChainAsync } = (0, import_wagmi11.useSwitchChain)();
  const { sendTransactionAsync } = (0, import_wagmi11.useSendTransaction)();
  const { writeContractAsync } = (0, import_wagmi11.useWriteContract)();
  const amount = fixedAmount ?? enteredAmount;
  const split = getSplitBps(recipients, shareUnit);
  const chains = chainIds ? chainIds.flatMap((id) => configChains.find((c) => c.id === id) ?? []) : configChains;
  const chain = chains.find(({ id }) => id === currentChainId) ?? chains[0];
  const currencies = chain ? getChainCurrencies(chain, offeredCurrencies) : [];
  const currency = currencies.length === 1 ? currencies[0] : currencies.find(({ id }) => id === currencyId);
  const total = currency && parseAmount(amount, currency.decimals);
  const amounts = run?.amounts ?? (total && split.bps ? splitAmount(total, split.bps) : []);
  const isTooSmall = amounts.some((value) => value === 0n);
  const getStatus = (index) => transfers[index]?.status ?? "idle";
  const toSend = recipients.flatMap(
    (_, index) => ["idle", "failed"].includes(getStatus(index)) ? [index] : []
  );
  const isDone = Boolean(run) && !toSend.length;
  const allConfirmed = Boolean(run) && recipients.every((_, index) => getStatus(index) === "confirmed");
  const hasFailed = recipients.some((_, index) => getStatus(index) === "failed");
  const shown = run ?? (currency && total ? { currency, total } : void 0);
  const explorerUrl = configChains.find(({ id }) => id === run?.chainId)?.blockExplorers?.default.url;
  let hint = "";
  if (split.error) {
    hint = `Split payments are unavailable: ${split.error}`;
  } else if (!currencies.length) {
    hint = chain ? `There are no currencies to send on ${chain.name}.` : "Split payments are unavailable: no supported chain is configured.";
  } else if (!account) {
    hint = "Connect your wallet to send the payment.";
  } else if (amount && currency && !total) {
    hint = fixedAmount ? `${currency.symbol} can't represent the amount ${fixedAmount} exactly.` : `Enter an amount above 0 with at most ${currency.decimals} decimal places.`;
  } else if (!run && isTooSmall) {
    hint = "The amount is too small to split between every recipient.";
  }
  const onSuccessRef = React14.useRef(onSuccess);
  onSuccessRef.current = onSuccess;
  const reported = React14.useRef(void 0);
  React14.useEffect(() => {
    if (!run || !allConfirmed || reported.current === run) return;
    reported.current = run;
    onSuccessRef.current?.({
      chainId: run.chainId,
      currency: run.currency,
      total: run.total,
      transfers: recipients.map(({ address }, index) => ({
        address,
        amount: run.amounts[index],
        hash: transfers[index].hash
      }))
    });
  }, [run, allConfirmed, recipients, transfers]);
  const updateTransfer = (index, update) => setTransfers((current) => {
    const next = recipients.map((_, i) => current[i] ?? { status: "idle" });
    next[index] = update;
    return next;
  });
  const handleSwitchChain = async (id) => {
    setError("");
    try {
      await switchChainAsync({ chainId: id });
    } catch (error2) {
      setError(getErrorMessage6(error2));
    }
  };
  const handleSend = async () => {
    const current = run ?? (split.bps && chain && currency && total && !isTooSmall ? {
      chainId: chain.id,
      currency,
      total,
      amounts: splitAmount(total, split.bps)
    } : void 0);
    if (!current || !toSend.length) return;
    const { chainId, currency: sendCurrency } = current;
    setError("");
    setIsSending(true);
    try {
      if (walletChainId !== chainId) await switchChainAsync({ chainId });
    } catch (error2) {
      setError(getErrorMessage6(error2));
      setIsSending(false);
      return;
    }
    for (const index of toSend) {
      const to = recipients[index].address;
      const value = current.amounts[index];
      updateTransfer(index, { status: "signing" });
      let hash;
      try {
        hash = sendCurrency.address ? await writeContractAsync({
          chainId,
          address: sendCurrency.address,
          abi: transferAbi3,
          functionName: "transfer",
          args: [to, value]
        }) : await sendTransactionAsync({ chainId, to, value });
      } catch (error2) {
        const message = getErrorMessage6(error2);
        updateTransfer(index, { status: "failed", error: message });
        setError(message);
        break;
      }
      setRun(current);
      updateTransfer(index, { status: "pending", hash });
      (0, import_actions3.waitForTransactionReceipt)(config, { hash, chainId }).then(
        ({ status }) => updateTransfer(
          index,
          status === "success" ? { status: "confirmed", hash } : { status: "failed", hash, error: "Transaction reverted." }
        ),
        (error2) => updateTransfer(index, {
          status: "failed",
          hash,
          error: getErrorMessage6(error2)
        })
      );
    }
    setIsSending(false);
  };
  const isLocked = isSending || Boolean(run);
  const pendingCount = recipients.filter(
    (_, index) => ["signing", "pending"].includes(getStatus(index))
  ).length;
  return /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(Drawer, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(DrawerTrigger, { asChild: true, children: trigger ?? /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
      Button,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        className: cn("flex items-center gap-2", className),
        children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("span", { children: "Split Payment" })
      }
    ) }),
    /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(DrawerContent, { className: "max-h-[90dvh]", children: /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "mx-auto w-full max-w-sm overflow-y-auto", children: [
      /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(DrawerHeader, { className: "space-y-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(DrawerTitle, { children: title }),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(DrawerDescription, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { children: description }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex flex-col gap-6 p-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("h3", { className: "text-lg font-semibold", children: "Select Chain" }),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { className: "flex flex-wrap gap-2", children: chains.map(({ id, name }) => {
          const Logo = chainLogos3[id];
          const isSelected = id === (run?.chainId ?? chain?.id);
          return /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(
            Button,
            {
              type: "button",
              onClick: () => handleSwitchChain(id),
              disabled: isLocked,
              size: "sm",
              "aria-pressed": isSelected,
              className: cn(
                "h-8 gap-2 border",
                isSelected && "border-primary bg-accent shadow-md",
                isSelected && chainShadows3[id]
              ),
              variant: isSelected ? "outline" : "secondary",
              children: [
                Logo && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(Logo, { className: "h-5 w-5", "aria-hidden": true }),
                name
              ]
            },
            id
          );
        }) }),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(
          Select,
          {
            value: (run?.currency ?? currency)?.id ?? "",
            onValueChange: setCurrencyId,
            disabled: isLocked,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(SelectTrigger, { className: "w-full", "aria-label": "Currency", children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(SelectValue, { placeholder: "Currency" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(SelectContent, { children: (run ? [run.currency] : currencies).map(
                ({ id, name, symbol }) => /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(SelectItem, { value: id, children: [
                  name,
                  " (",
                  symbol,
                  ")"
                ] }, id)
              ) })
            ]
          }
        ),
        fixedAmount === void 0 && /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("label", { htmlFor: amountId, className: "text-sm font-medium", children: "Total amount" }),
          /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
            Input,
            {
              id: amountId,
              placeholder: "Enter amount",
              value: enteredAmount,
              onChange: (event) => setEnteredAmount(event.target.value),
              disabled: isLocked,
              inputMode: "decimal",
              autoComplete: "off"
            }
          )
        ] }),
        split.bps && /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("h3", { className: "text-sm font-medium", children: "Breakdown" }),
          /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("ul", { className: "flex flex-col divide-y rounded-md border", children: recipients.map(({ address, label }, index) => {
            const transfer = transfers[index];
            const status = getStatus(index);
            const value = amounts[index];
            return /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(
              "li",
              {
                className: "flex flex-col gap-1 p-3 text-sm",
                "aria-label": `Recipient ${index + 1}`,
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex items-center justify-between gap-2", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("span", { className: "truncate font-medium", title: address, children: label ?? shortenAddress(address) }),
                    /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("span", { className: "shrink-0 text-muted-foreground", children: formatBps(split.bps[index]) })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex items-center justify-between gap-2", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("span", { children: shown && value !== void 0 ? `${(0, import_viem10.formatUnits)(value, shown.currency.decimals)} ${shown.currency.symbol}` : "\u2014" }),
                    /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(
                      "span",
                      {
                        className: cn(
                          "flex shrink-0 items-center gap-2",
                          statusClasses[status]
                        ),
                        children: [
                          statusLabels[status],
                          transfer?.hash && explorerUrl && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
                            "a",
                            {
                              href: `${explorerUrl}/tx/${transfer.hash}`,
                              target: "_blank",
                              rel: "noopener noreferrer",
                              className: "text-blue-500 underline",
                              children: "View"
                            }
                          )
                        ]
                      }
                    )
                  ] }),
                  transfer?.error && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("p", { className: "break-words text-xs text-red-600", children: transfer.error })
                ]
              },
              index
            );
          }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
          hint && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("p", { className: "text-muted-foreground", children: hint }),
          error && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("p", { className: "break-words text-red-600", children: error }),
          run && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("p", { children: allConfirmed ? "Every payment is confirmed. Thank you! \u{1F680}" : pendingCount ? "Waiting for confirmations\u2026" : hasFailed ? "Some payments failed. You can retry them." : null })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(DrawerFooter, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
          Button,
          {
            type: "button",
            onClick: handleSend,
            disabled: Boolean(split.error) || !account || isSending || isDone || !run && (!total || isTooSmall),
            children: isSending ? "Confirm in your wallet\u2026" : allConfirmed ? "Sent" : run && toSend.length ? `Retry ${toSend.length} remaining payment${toSend.length === 1 ? "" : "s"}` : isDone ? "Waiting for confirmations\u2026" : shown ? `Send ${(0, import_viem10.formatUnits)(shown.total, shown.currency.decimals)} ${shown.currency.symbol}` : "Send"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(DrawerClose, { asChild: true, children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(Button, { type: "button", variant: "outline", children: run ? "Close" : "Cancel" }) })
      ] })
    ] }) })
  ] });
}

// src/components/TokenAmountInput.tsx
var React15 = __toESM(require("react"));
var import_wagmi12 = require("wagmi");
var import_viem11 = require("viem");
var import_jsx_runtime20 = require("react/jsx-runtime");
function TokenAmountInput({
  value,
  onValueChange,
  onCurrencyChange,
  currencies: offeredCurrencies = defaultCurrencies,
  chainId: chainIdProp,
  label = "Amount",
  disabled,
  className
}) {
  const amountId = React15.useId();
  const [currencyId, setCurrencyId] = React15.useState("");
  const { address: account } = (0, import_wagmi12.useAccount)();
  const currentChainId = (0, import_wagmi12.useChainId)();
  const configChains = (0, import_wagmi12.useChains)();
  const chainId = chainIdProp ?? currentChainId;
  const chain = configChains.find(({ id }) => id === chainId);
  const currencies = chain ? getChainCurrencies(chain, offeredCurrencies) : [];
  const currency = currencies.length === 1 ? currencies[0] : currencies.find(({ id }) => id === currencyId);
  const nativeBalance = (0, import_wagmi12.useBalance)({
    address: account,
    chainId,
    query: { enabled: !!account && !!currency && !currency.address }
  });
  const tokenBalance = (0, import_wagmi12.useReadContract)({
    chainId,
    address: currency?.address,
    abi: import_viem11.erc20Abi,
    functionName: "balanceOf",
    args: account ? [account] : void 0,
    query: { enabled: !!account && !!currency?.address }
  });
  const balance = currency?.address ? tokenBalance.data : nativeBalance.data?.value;
  const onCurrencyChangeRef = React15.useRef(onCurrencyChange);
  onCurrencyChangeRef.current = onCurrencyChange;
  const selectedId = currency?.id;
  React15.useEffect(() => {
    onCurrencyChangeRef.current?.(currency);
  }, [selectedId]);
  const parsed = currency && parseAmount(value, currency.decimals);
  let error = "";
  if (value && currency && !parsed) {
    error = `Enter an amount above 0 with at most ${currency.decimals} decimal places.`;
  } else if (parsed && balance !== void 0 && parsed > balance) {
    error = "Insufficient balance.";
  }
  const errorId = `${amountId}-error`;
  let hint = "";
  if (!chain) hint = "Unsupported network.";
  else if (!currencies.length)
    hint = `No currencies available on ${chain.name}.`;
  else if (!account) hint = "Connect your wallet to see your balance.";
  return /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: cn("flex flex-col gap-2", className), children: [
    /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)(
      Select,
      {
        value: currency?.id ?? "",
        onValueChange: setCurrencyId,
        disabled,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(SelectTrigger, { className: "w-full", "aria-label": "Currency", children: /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(SelectValue, { placeholder: "Currency" }) }),
          /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(SelectContent, { children: currencies.map(({ id, name, symbol }) => /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)(SelectItem, { value: id, children: [
            name,
            " (",
            symbol,
            ")"
          ] }, id)) })
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("label", { htmlFor: amountId, className: "text-sm font-medium", children: label }),
      currency && balance !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("span", { className: "text-sm text-muted-foreground", children: [
        "Balance: ",
        (0, import_viem11.formatUnits)(balance, currency.decimals),
        " ",
        currency.symbol
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(
        Input,
        {
          id: amountId,
          placeholder: "Enter amount",
          value,
          onChange: (event) => onValueChange(event.target.value),
          disabled,
          inputMode: "decimal",
          autoComplete: "off",
          "aria-invalid": !!error,
          "aria-describedby": error ? errorId : void 0
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(
        Button,
        {
          type: "button",
          variant: "outline",
          onClick: () => currency && balance !== void 0 && onValueChange((0, import_viem11.formatUnits)(balance, currency.decimals)),
          disabled: disabled || !currency || balance === void 0,
          children: "Max"
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
      hint && /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("p", { className: "text-muted-foreground", children: hint }),
      error && /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("p", { id: errorId, className: "break-words text-red-600", children: error })
    ] })
  ] });
}

// src/components/TokenGate.tsx
var React16 = __toESM(require("react"));
var import_wagmi13 = require("wagmi");
var import_viem12 = require("viem");
var import_jsx_runtime21 = require("react/jsx-runtime");
var erc20Abi3 = (0, import_viem12.parseAbi)([
  "function balanceOf(address owner) view returns (uint256)"
]);
var erc721Abi = (0, import_viem12.parseAbi)([
  "function balanceOf(address owner) view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)"
]);
var erc1155Abi = (0, import_viem12.parseAbi)([
  "function balanceOf(address account, uint256 id) view returns (uint256)"
]);
function getErrorMessage7(error) {
  const { shortMessage, message } = error;
  return shortMessage || message || "Something went wrong. Please try again.";
}
function describeRequirement(requirement) {
  if (requirement.label) return requirement.label;
  const minBalance = requirement.minBalance ?? 1n;
  switch (requirement.type) {
    case "erc20":
      return requirement.decimals !== void 0 && requirement.symbol ? `${(0, import_viem12.formatUnits)(minBalance, requirement.decimals)} ${requirement.symbol}` : `${minBalance} of token ${requirement.address}`;
    case "erc721":
      return requirement.tokenId !== void 0 ? `NFT #${requirement.tokenId} of ${requirement.address}` : `${minBalance} NFT${minBalance === 1n ? "" : "s"} of ${requirement.address}`;
    case "erc1155":
      return `${minBalance} of token #${requirement.tokenId} of ${requirement.address}`;
  }
}
function TokenGate({
  children,
  requirements: requirementsProp,
  mode = "all",
  check,
  chainId: requiredChainId,
  fallback = {},
  onStatusChange,
  className
}) {
  const { address, chainId: walletChainId, isConnected } = (0, import_wagmi13.useAccount)();
  const configChains = (0, import_wagmi13.useChains)();
  const { switchChainAsync } = (0, import_wagmi13.useSwitchChain)();
  const [switchError, setSwitchError] = React16.useState("");
  const requirements = React16.useMemo(
    () => requirementsProp === void 0 ? [] : Array.isArray(requirementsProp) ? requirementsProp : [requirementsProp],
    [requirementsProp]
  );
  const isWrongChain = requiredChainId !== void 0 && walletChainId !== requiredChainId;
  const canRead = Boolean(address) && !isWrongChain;
  const contracts = requirements.map((requirement) => {
    const chainId = requirement.chainId ?? requiredChainId ?? walletChainId;
    const owner = address ?? "0x0000000000000000000000000000000000000000";
    switch (requirement.type) {
      case "erc20":
        return {
          chainId,
          address: requirement.address,
          abi: erc20Abi3,
          functionName: "balanceOf",
          args: [owner]
        };
      case "erc721":
        return requirement.tokenId !== void 0 ? {
          chainId,
          address: requirement.address,
          abi: erc721Abi,
          functionName: "ownerOf",
          args: [requirement.tokenId]
        } : {
          chainId,
          address: requirement.address,
          abi: erc721Abi,
          functionName: "balanceOf",
          args: [owner]
        };
      case "erc1155":
        return {
          chainId,
          address: requirement.address,
          abi: erc1155Abi,
          functionName: "balanceOf",
          args: [owner, requirement.tokenId]
        };
    }
  });
  const reads = (0, import_wagmi13.useReadContracts)({
    contracts,
    query: { enabled: canRead && requirements.length > 0 }
  });
  const results = requirements.map((requirement, index) => {
    const read = reads.data?.[index];
    let balance;
    if (read?.status === "success") {
      balance = requirement.type === "erc721" && requirement.tokenId !== void 0 ? address && (0, import_viem12.isAddressEqual)(read.result, address) ? 1n : 0n : read.result;
    } else if (read?.status === "failure" && requirement.type === "erc721" && requirement.tokenId !== void 0) {
      balance = 0n;
    }
    const minBalance = requirement.type === "erc721" && requirement.tokenId !== void 0 ? 1n : requirement.minBalance ?? 1n;
    return {
      requirement,
      balance,
      met: balance !== void 0 && balance >= minBalance
    };
  });
  const readsPending = canRead && requirements.length > 0 && (reads.isPending || !reads.data);
  const readError = reads.error ?? reads.data?.find(
    (read, index) => read.status === "failure" && results[index]?.balance === void 0
  )?.error;
  const requirementsMet = !requirements.length || (mode === "all" ? results.every(({ met }) => met) : results.some(({ met }) => met));
  const checkRef = React16.useRef(check);
  checkRef.current = check;
  const hasCheck = Boolean(check);
  const checkKey = hasCheck && canRead && !readsPending && requirementsMet && address ? JSON.stringify([
    address,
    walletChainId,
    results.map(({ balance }) => balance?.toString())
  ]) : void 0;
  const [checkResult, setCheckResult] = React16.useState();
  React16.useEffect(() => {
    if (!checkKey || !address || !checkRef.current) return;
    let cancelled = false;
    const context = { address, chainId: walletChainId, results };
    Promise.resolve().then(() => checkRef.current(context)).then(
      (passed) => {
        if (!cancelled) setCheckResult({ key: checkKey, passed: !!passed });
      },
      (error2) => {
        if (!cancelled)
          setCheckResult({
            key: checkKey,
            passed: false,
            error: getErrorMessage7(error2)
          });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [checkKey]);
  const currentCheck = checkResult && checkResult.key === checkKey ? checkResult : void 0;
  let status;
  if (!isConnected || !address) status = "disconnected";
  else if (isWrongChain) status = "wrongChain";
  else if (readsPending || checkKey && !currentCheck) status = "loading";
  else if (requirementsMet && (!hasCheck || currentCheck?.passed))
    status = "unlocked";
  else status = "locked";
  const onStatusChangeRef = React16.useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;
  React16.useEffect(() => {
    onStatusChangeRef.current?.(status);
  }, [status]);
  const requiredChain = configChains.find(({ id }) => id === requiredChainId);
  const requiredChainName = requiredChain?.name ?? `chain ${requiredChainId}`;
  const switchChain = async () => {
    if (requiredChainId === void 0) return;
    setSwitchError("");
    try {
      await switchChainAsync({ chainId: requiredChainId });
    } catch (error2) {
      setSwitchError(getErrorMessage7(error2));
    }
  };
  const error = status === "locked" ? currentCheck?.error ?? (readError ? getErrorMessage7(readError) : void 0) : status === "wrongChain" ? switchError || void 0 : void 0;
  if (status === "unlocked") return /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_jsx_runtime21.Fragment, { children });
  const state = {
    status,
    address,
    chainId: walletChainId,
    requiredChainId,
    results,
    error,
    switchChain,
    refetch: () => void reads.refetch()
  };
  const custom = fallback[status];
  if (custom !== void 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_jsx_runtime21.Fragment, { children: typeof custom === "function" ? custom(state) : custom });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(
    "div",
    {
      className: cn(
        "flex flex-col gap-3 rounded-lg border bg-background p-4 text-sm",
        className
      ),
      role: status === "loading" ? "status" : void 0,
      "aria-live": "polite",
      children: [
        status === "disconnected" && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("p", { className: "text-muted-foreground", children: "Connect your wallet to unlock this content." }),
        status === "wrongChain" && /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(import_jsx_runtime21.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("p", { className: "text-muted-foreground", children: [
            "Switch to ",
            requiredChainName,
            " to unlock this content."
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(Button, { type: "button", size: "sm", onClick: switchChain, children: [
            "Switch to ",
            requiredChainName
          ] })
        ] }),
        status === "loading" && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("p", { className: "text-muted-foreground", children: "Checking access\u2026" }),
        status === "locked" && /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(import_jsx_runtime21.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("p", { className: "font-medium", children: "This content is locked." }),
          requirements.length > 0 && !requirementsMet ? /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "flex flex-col gap-1", children: [
            /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("p", { className: "text-muted-foreground", children: requirements.length === 1 ? "To unlock it, hold:" : mode === "all" ? "To unlock it, hold all of:" : "To unlock it, hold any of:" }),
            /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("ul", { className: "list-disc pl-5", children: results.map(({ requirement, met }, index) => /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)(
              "li",
              {
                className: cn("break-words", met && "text-muted-foreground"),
                children: [
                  describeRequirement(requirement),
                  met && " \u2713"
                ]
              },
              index
            )) })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("p", { className: "text-muted-foreground", children: "Your wallet doesn't meet the requirements to access it." })
        ] }),
        error && /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("p", { className: "break-words text-red-600", children: error })
      ]
    }
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  AddressBadge,
  AddressInput,
  AllowanceTable,
  ApproveAndCallButton,
  ChainGuard,
  CryptoCheckout,
  GasFeePreview,
  SiweButton,
  SplitPaymentDrawer,
  TipDrawer,
  TokenAmountInput,
  TokenGate,
  TxStatus,
  formatSiweMessage,
  getPaymentUri,
  getSplitBps,
  getWalletErrorMessage,
  splitAmount,
  usdToTokenAmount
});
