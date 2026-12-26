"use client";

// src/components/Tip.tsx
import * as React5 from "react";
import {
  useAccount,
  useChainId,
  useChains,
  useSendTransaction,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract
} from "wagmi";
import {
  formatUnits,
  isAddress,
  parseAbi,
  zeroAddress
} from "viem";

// src/components/ui/drawer.tsx
import * as React from "react";
import { Drawer as DrawerPrimitive } from "vaul";

// lib/utils.ts
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// src/components/ui/drawer.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var Drawer = ({
  shouldScaleBackground = true,
  ...props
}) => /* @__PURE__ */ jsx(
  DrawerPrimitive.Root,
  {
    shouldScaleBackground,
    ...props
  }
);
Drawer.displayName = "Drawer";
var DrawerTrigger = DrawerPrimitive.Trigger;
var DrawerPortal = DrawerPrimitive.Portal;
var DrawerClose = DrawerPrimitive.Close;
var DrawerOverlay = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DrawerPrimitive.Overlay,
  {
    ref,
    className: cn("fixed inset-0 z-50 bg-black/80", className),
    ...props
  }
));
DrawerOverlay.displayName = DrawerPrimitive.Overlay.displayName;
var DrawerContent = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs(DrawerPortal, { children: [
  /* @__PURE__ */ jsx(DrawerOverlay, {}),
  /* @__PURE__ */ jsxs(
    DrawerPrimitive.Content,
    {
      ref,
      className: cn(
        "fixed inset-x-0 bottom-0 z-50 mt-24 flex h-auto flex-col rounded-t-[10px] border bg-background",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ jsx("div", { className: "mx-auto mt-4 h-2 w-[100px] rounded-full bg-muted" }),
        children
      ]
    }
  )
] }));
DrawerContent.displayName = "DrawerContent";
var DrawerHeader = ({
  className,
  ...props
}) => /* @__PURE__ */ jsx(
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
}) => /* @__PURE__ */ jsx(
  "div",
  {
    className: cn("mt-auto flex flex-col gap-2 p-4", className),
    ...props
  }
);
DrawerFooter.displayName = "DrawerFooter";
var DrawerTitle = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DrawerPrimitive.Title,
  {
    ref,
    className: cn(
      "text-lg font-semibold leading-none tracking-tight",
      className
    ),
    ...props
  }
));
DrawerTitle.displayName = DrawerPrimitive.Title.displayName;
var DrawerDescription = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DrawerPrimitive.Description,
  {
    ref,
    className: cn("text-sm text-muted-foreground", className),
    ...props
  }
));
DrawerDescription.displayName = DrawerPrimitive.Description.displayName;

// src/components/ui/input.tsx
import * as React2 from "react";
import { jsx as jsx2 } from "react/jsx-runtime";
var Input = React2.forwardRef(
  ({ className, type, ...props }, ref) => {
    return /* @__PURE__ */ jsx2(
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
import { jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";
function PolygonLogo(props) {
  return /* @__PURE__ */ jsxs2(
    "svg",
    {
      width: "360",
      height: "360",
      viewBox: "0 0 360 360",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      ...props,
      children: [
        /* @__PURE__ */ jsx3("rect", { width: "360", height: "360", rx: "180", fill: "#6C00F6" }),
        /* @__PURE__ */ jsx3(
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
import { jsx as jsx4, jsxs as jsxs3 } from "react/jsx-runtime";
function OptimismLogo(props) {
  return /* @__PURE__ */ jsxs3(
    "svg",
    {
      width: "500",
      height: "500",
      viewBox: "0 0 500 500",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      ...props,
      children: [
        /* @__PURE__ */ jsx4("circle", { cx: "250", cy: "250", r: "250", fill: "#FF0420" }),
        /* @__PURE__ */ jsx4(
          "path",
          {
            d: "M177.133 316.446C162.247 316.446 150.051 312.943 140.544 305.938C131.162 298.808 126.471 288.676 126.471 275.541C126.471 272.789 126.784 269.411 127.409 265.408C129.036 256.402 131.35 245.581 134.352 232.947C142.858 198.547 164.812 181.347 200.213 181.347C209.845 181.347 218.476 182.973 226.107 186.225C233.738 189.352 239.742 194.106 244.12 200.486C248.498 206.74 250.688 214.246 250.688 223.002C250.688 225.629 250.375 228.944 249.749 232.947C247.873 244.08 245.621 254.901 242.994 265.408C238.616 282.546 231.048 295.368 220.29 303.874C209.532 312.255 195.147 316.446 177.133 316.446ZM179.76 289.426C186.766 289.426 192.707 287.362 197.586 283.234C202.59 279.106 206.155 272.789 208.281 264.283C211.158 252.524 213.348 242.266 214.849 233.51C215.349 230.883 215.599 228.194 215.599 225.441C215.599 214.058 209.657 208.366 197.774 208.366C190.768 208.366 184.764 210.43 179.76 214.558C174.882 218.687 171.379 225.004 169.253 233.51C167.001 241.891 164.749 252.149 162.498 264.283C161.997 266.784 161.747 269.411 161.747 272.163C161.747 283.672 167.752 289.426 179.76 289.426Z",
            fill: "white"
          }
        ),
        /* @__PURE__ */ jsx4(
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
import { jsx as jsx5, jsxs as jsxs4 } from "react/jsx-runtime";
function BaseLogo(props) {
  return /* @__PURE__ */ jsxs4(
    "svg",
    {
      width: "146",
      height: "146",
      viewBox: "0 0 146 146",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      ...props,
      children: [
        /* @__PURE__ */ jsx5("circle", { cx: "73", cy: "73", r: "73", fill: "#0052FF" }),
        /* @__PURE__ */ jsx5(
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
import { jsx as jsx6, jsxs as jsxs5 } from "react/jsx-runtime";
function EthereumLogo(props) {
  return /* @__PURE__ */ jsx6(
    "svg",
    {
      width: "500",
      height: "500",
      viewBox: "-120 -30 500 500",
      version: "1.1",
      xmlns: "http://www.w3.org/2000/svg",
      ...props,
      children: /* @__PURE__ */ jsx6(
        "g",
        {
          stroke: "none",
          strokeWidth: "1",
          fill: "none",
          fillRule: "evenodd",
          children: /* @__PURE__ */ jsxs5("g", { fillRule: "nonzero", children: [
            /* @__PURE__ */ jsx6(
              "polygon",
              {
                fill: "#343434",
                points: "127.56 0 125.09 9.14 125.09 279.64 127.56 281.87 255.12 210.98"
              }
            ),
            /* @__PURE__ */ jsx6(
              "polygon",
              {
                fill: "#8C8C8C",
                points: "127.56 0 0 210.98 127.56 281.87 127.56 150.86"
              }
            ),
            /* @__PURE__ */ jsx6(
              "polygon",
              {
                fill: "#3C3C3B",
                points: "127.56 302.71 126.14 304.32 126.14 414.35 127.56 417 255.19 237.89"
              }
            ),
            /* @__PURE__ */ jsx6(
              "polygon",
              {
                fill: "#8C8C8C",
                points: "127.56 417 127.56 302.71 0 237.89"
              }
            ),
            /* @__PURE__ */ jsx6(
              "polygon",
              {
                fill: "#141414",
                points: "127.56 281.87 255.12 210.98 127.56 150.86"
              }
            ),
            /* @__PURE__ */ jsx6(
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
import * as React3 from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { jsx as jsx7, jsxs as jsxs6 } from "react/jsx-runtime";
var Select = SelectPrimitive.Root;
var SelectValue = SelectPrimitive.Value;
var SelectTrigger = React3.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs6(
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
      /* @__PURE__ */ jsx7(SelectPrimitive.Icon, { asChild: true, children: /* @__PURE__ */ jsx7(ChevronDown, { className: "h-4 w-4 opacity-50" }) })
    ]
  }
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;
var SelectScrollUpButton = React3.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx7(
  SelectPrimitive.ScrollUpButton,
  {
    ref,
    className: cn(
      "flex cursor-default items-center justify-center py-1",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx7(ChevronUp, { className: "h-4 w-4" })
  }
));
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;
var SelectScrollDownButton = React3.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx7(
  SelectPrimitive.ScrollDownButton,
  {
    ref,
    className: cn(
      "flex cursor-default items-center justify-center py-1",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx7(ChevronDown, { className: "h-4 w-4" })
  }
));
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName;
var SelectContent = React3.forwardRef(({ className, children, position = "popper", ...props }, ref) => /* @__PURE__ */ jsx7(SelectPrimitive.Portal, { children: /* @__PURE__ */ jsxs6(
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
      /* @__PURE__ */ jsx7(SelectScrollUpButton, {}),
      /* @__PURE__ */ jsx7(
        SelectPrimitive.Viewport,
        {
          className: cn(
            "p-1",
            position === "popper" && "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]"
          ),
          children
        }
      ),
      /* @__PURE__ */ jsx7(SelectScrollDownButton, {})
    ]
  }
) }));
SelectContent.displayName = SelectPrimitive.Content.displayName;
var SelectLabel = React3.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx7(
  SelectPrimitive.Label,
  {
    ref,
    className: cn("py-1.5 pl-8 pr-2 text-sm font-semibold", className),
    ...props
  }
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;
var SelectItem = React3.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs6(
  SelectPrimitive.Item,
  {
    ref,
    className: cn(
      "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    ),
    ...props,
    children: [
      /* @__PURE__ */ jsx7("span", { className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center", children: /* @__PURE__ */ jsx7(SelectPrimitive.ItemIndicator, { children: /* @__PURE__ */ jsx7(Check, { className: "h-4 w-4" }) }) }),
      /* @__PURE__ */ jsx7(SelectPrimitive.ItemText, { children })
    ]
  }
));
SelectItem.displayName = SelectPrimitive.Item.displayName;
var SelectSeparator = React3.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx7(
  SelectPrimitive.Separator,
  {
    ref,
    className: cn("-mx-1 my-1 h-px bg-muted", className),
    ...props
  }
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

// src/components/ui/button.tsx
import * as React4 from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { jsx as jsx8 } from "react/jsx-runtime";
var buttonVariants = cva(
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
    const Comp = asChild ? Slot : "button";
    return /* @__PURE__ */ jsx8(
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
import { parseUnits } from "viem";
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
  const value = parseUnits(`${match[1] || "0"}.${match[2] || "0"}`, decimals);
  return value > 0n ? value : void 0;
}

// src/components/Tip.tsx
import { jsx as jsx9, jsxs as jsxs7 } from "react/jsx-runtime";
var transferAbi = parseAbi(["function transfer(address to, uint256 amount)"]);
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
  const { address: account, chainId: walletChainId } = useAccount();
  const currentChainId = useChainId();
  const configChains = useChains();
  const { switchChainAsync } = useSwitchChain();
  const { sendTransactionAsync } = useSendTransaction();
  const { writeContractAsync } = useWriteContract();
  const receipt = useWaitForTransactionReceipt({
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
  const isRecipientValid = isAddress(tipJarAddress) && tipJarAddress !== zeroAddress;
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
  return /* @__PURE__ */ jsxs7(Drawer, { children: [
    /* @__PURE__ */ jsx9(DrawerTrigger, { asChild: true, children: trigger ?? /* @__PURE__ */ jsxs7(
      Button,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        className: cn("flex items-center gap-2", className),
        children: [
          /* @__PURE__ */ jsx9(PointerIcon, { className: "h-5 w-5", "aria-hidden": true }),
          /* @__PURE__ */ jsx9("span", { children: "Send Tip" })
        ]
      }
    ) }),
    /* @__PURE__ */ jsx9(DrawerContent, { className: "max-h-[90dvh]", children: /* @__PURE__ */ jsxs7("div", { className: "mx-auto w-full max-w-sm overflow-y-auto", children: [
      /* @__PURE__ */ jsxs7(DrawerHeader, { className: "space-y-4", children: [
        /* @__PURE__ */ jsx9(DrawerTitle, { children: title }),
        /* @__PURE__ */ jsx9(DrawerDescription, { asChild: true, children: /* @__PURE__ */ jsx9("div", { children: description }) })
      ] }),
      /* @__PURE__ */ jsxs7("div", { className: "flex flex-col gap-6 p-4", children: [
        /* @__PURE__ */ jsx9("h3", { className: "text-lg font-semibold", children: "Select Chain" }),
        /* @__PURE__ */ jsx9("div", { className: "flex flex-wrap gap-2", children: chains.map(({ id, name }) => {
          const Logo = chainLogos[id];
          const isSelected = id === chain?.id;
          return /* @__PURE__ */ jsxs7(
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
                Logo && /* @__PURE__ */ jsx9(Logo, { className: "h-5 w-5", "aria-hidden": true }),
                name
              ]
            },
            id
          );
        }) }),
        /* @__PURE__ */ jsxs7(
          Select,
          {
            value: currency?.id ?? "",
            onValueChange: setCurrencyId,
            disabled: isSending,
            children: [
              /* @__PURE__ */ jsx9(SelectTrigger, { className: "w-full", "aria-label": "Currency", children: /* @__PURE__ */ jsx9(SelectValue, { placeholder: "Currency" }) }),
              /* @__PURE__ */ jsx9(SelectContent, { children: currencies.map(({ id, name, symbol }) => /* @__PURE__ */ jsxs7(SelectItem, { value: id, children: [
                name,
                " (",
                symbol,
                ")"
              ] }, id)) })
            ]
          }
        ),
        /* @__PURE__ */ jsxs7("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ jsx9("label", { htmlFor: amountId, className: "text-sm font-medium", children: "Amount" }),
          /* @__PURE__ */ jsx9(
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
        /* @__PURE__ */ jsxs7("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
          hint && /* @__PURE__ */ jsx9("p", { className: "text-muted-foreground", children: hint }),
          error && /* @__PURE__ */ jsx9("p", { className: "break-words text-red-600", children: error }),
          tip && /* @__PURE__ */ jsxs7("p", { children: [
            receipt.isSuccess ? "Thanks for the tip! \u{1F680}" : receipt.isError ? "Your tip failed or could not be confirmed." : "Tip sent. Waiting for confirmation\u2026",
            " ",
            explorerUrl && /* @__PURE__ */ jsx9(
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
      /* @__PURE__ */ jsxs7(DrawerFooter, { children: [
        /* @__PURE__ */ jsx9(
          Button,
          {
            type: "button",
            onClick: handleSend,
            disabled: !isRecipientValid || !account || !value || isSending,
            children: isSending ? "Confirm in your wallet\u2026" : currency && value ? `Send ${formatUnits(value, currency.decimals)} ${currency.symbol}` : "Send"
          }
        ),
        /* @__PURE__ */ jsx9(DrawerClose, { asChild: true, children: /* @__PURE__ */ jsx9(Button, { type: "button", variant: "outline", children: tip ? "Close" : "Cancel" }) })
      ] })
    ] }) })
  ] });
}
function PointerIcon(props) {
  return /* @__PURE__ */ jsxs7(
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
        /* @__PURE__ */ jsx9("path", { d: "M22 14a8 8 0 0 1-8 8" }),
        /* @__PURE__ */ jsx9("path", { d: "M18 11v-1a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" }),
        /* @__PURE__ */ jsx9("path", { d: "M14 10V9a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v1" }),
        /* @__PURE__ */ jsx9("path", { d: "M10 9.5V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v10" }),
        /* @__PURE__ */ jsx9("path", { d: "M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" })
      ]
    }
  );
}

// src/components/AddressBadge.tsx
import * as React6 from "react";
import { Check as Check2, Copy, ExternalLink } from "lucide-react";
import { getAddress, isAddress as isAddress2 } from "viem";
import { normalize } from "viem/ens";
import { useChainId as useChainId2, useChains as useChains2, useEnsAvatar, useEnsName } from "wagmi";
import { Fragment, jsx as jsx10, jsxs as jsxs8 } from "react/jsx-runtime";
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
    return normalize(name);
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
  const validAddress = isAddress2(address, { strict: false }) ? getAddress(address) : void 0;
  const displayAddress = validAddress ?? address;
  const currentChainId = useChainId2();
  const chains = useChains2();
  const targetChainId = chainId ?? currentChainId;
  const { data: ensName } = useEnsName({
    address: validAddress,
    chainId: ensChainId,
    query: { enabled: Boolean(showEns && validAddress) }
  });
  const normalizedEns = safeNormalizeEns(ensName);
  const { data: ensAvatar } = useEnsAvatar({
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
    return /* @__PURE__ */ jsx10(
      "span",
      {
        role: "status",
        className: cn(
          "inline-flex items-center rounded-md border border-red-300 bg-background font-medium text-red-600",
          styles.container,
          className
        ),
        children: /* @__PURE__ */ jsx10("span", { children: "Invalid address" })
      }
    );
  }
  return /* @__PURE__ */ jsxs8(
    "span",
    {
      className: cn(
        "inline-flex items-center rounded-md border border-input bg-background font-medium text-foreground",
        styles.container,
        className
      ),
      children: [
        showAvatar && (ensAvatar && !avatarFailed ? /* @__PURE__ */ jsx10(
          "img",
          {
            src: ensAvatar,
            alt: ensName ?? displayAddress,
            onError: () => setAvatarFailed(true),
            className: cn("shrink-0 rounded-full object-cover", styles.avatar)
          }
        ) : /* @__PURE__ */ jsx10(
          "span",
          {
            "aria-hidden": "true",
            style: getIdenticonStyle(displayAddress),
            className: cn("shrink-0 rounded-full", styles.avatar)
          }
        )),
        /* @__PURE__ */ jsx10(
          "span",
          {
            className: cn("truncate", !(showEns && ensName) && "font-mono"),
            title: displayAddress,
            children: primaryLabel
          }
        ),
        copyable && /* @__PURE__ */ jsxs8(Fragment, { children: [
          /* @__PURE__ */ jsx10(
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
              children: copied ? /* @__PURE__ */ jsx10(
                Check2,
                {
                  className: cn(styles.icon, "text-emerald-600"),
                  "aria-hidden": true
                }
              ) : /* @__PURE__ */ jsx10(Copy, { className: styles.icon, "aria-hidden": true })
            }
          ),
          /* @__PURE__ */ jsx10("span", { className: "sr-only", "aria-live": "polite", children: copied ? "Address copied" : "" })
        ] }),
        showExplorerLink && resolvedExplorerUrl && /* @__PURE__ */ jsx10(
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
            children: /* @__PURE__ */ jsx10(ExternalLink, { className: styles.icon, "aria-hidden": true })
          }
        )
      ]
    }
  );
}

// src/components/AddressInput.tsx
import * as React7 from "react";
import { AlertCircle, Check as Check3, Loader2 } from "lucide-react";
import { getAddress as getAddress2, isAddress as isAddress3, zeroAddress as zeroAddress2 } from "viem";
import { normalize as normalize2 } from "viem/ens";
import { useEnsAddress, useEnsAvatar as useEnsAvatar2, useEnsName as useEnsName2 } from "wagmi";
import { jsx as jsx11, jsxs as jsxs9 } from "react/jsx-runtime";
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
    return { normalized: normalize2(value), invalid: false };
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
      if (!isAddress3(trimmed, { strict: false })) {
        syncError = "Invalid Ethereum address.";
      } else if (strictChecksum && !isAddress3(trimmed, { strict: true })) {
        syncError = "Invalid address checksum.";
      } else {
        const checksummed = getAddress2(trimmed);
        if (disallowZeroAddress && checksummed === zeroAddress2) {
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
  const ensAddressQuery = useEnsAddress({
    name: ensLookupName,
    chainId: ensChainId,
    query: { enabled: Boolean(enableEns && ensLookupName) }
  });
  const reverseEnsQuery = useEnsName2({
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
        const checksummed = getAddress2(ensAddressQuery.data);
        if (disallowZeroAddress && checksummed === zeroAddress2) {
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
  const ensAvatarQuery = useEnsAvatar2({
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
      if (nextTrimmed && (nextTrimmed.startsWith("0x") || nextTrimmed.startsWith("0X")) && isAddress3(nextTrimmed, { strict: strictChecksum })) {
        const checksummed = getAddress2(nextTrimmed);
        if (!disallowZeroAddress || checksummed !== zeroAddress2) {
          nextAddress = checksummed;
        }
      }
      lastEmittedChangeRef.current = `${nextAddress ?? ""}|${next}`;
      onChangeRef.current?.(nextAddress, next);
    }
  };
  return /* @__PURE__ */ jsxs9("div", { className: cn("flex flex-col gap-2", className), children: [
    label && /* @__PURE__ */ jsx11("label", { htmlFor: inputId, className: "text-sm font-medium", children: label }),
    /* @__PURE__ */ jsxs9("div", { className: "relative flex items-center", children: [
      /* @__PURE__ */ jsx11(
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
      /* @__PURE__ */ jsx11("span", { className: "pointer-events-none absolute right-3 flex items-center", children: isResolving ? /* @__PURE__ */ jsx11(
        Loader2,
        {
          className: "h-4 w-4 animate-spin text-muted-foreground",
          "aria-hidden": true
        }
      ) : displayError ? /* @__PURE__ */ jsx11(AlertCircle, { className: "h-4 w-4 text-red-600", "aria-hidden": true }) : resolvedAddress ? /* @__PURE__ */ jsx11(Check3, { className: "h-4 w-4 text-emerald-600", "aria-hidden": true }) : null })
    ] }),
    /* @__PURE__ */ jsx11("div", { id: statusId, className: "text-sm empty:hidden", "aria-live": "polite", children: displayError ? /* @__PURE__ */ jsx11("p", { role: "alert", className: "text-red-600", children: displayError }) : isResolving ? /* @__PURE__ */ jsx11("p", { className: "text-muted-foreground", children: "Resolving ENS name\u2026" }) : resolvedAddress ? /* @__PURE__ */ jsxs9("div", { className: "flex items-center gap-2 rounded-md border border-input bg-muted/40 px-2.5 py-1.5 text-xs", children: [
      resolvedAvatar && !avatarFailed ? /* @__PURE__ */ jsx11(
        "img",
        {
          src: resolvedAvatar,
          alt: resolvedEnsName ?? resolvedAddress,
          onError: () => setAvatarFailed(true),
          className: "h-5 w-5 shrink-0 rounded-full object-cover"
        }
      ) : /* @__PURE__ */ jsx11(
        "span",
        {
          "aria-hidden": "true",
          style: getIdenticonStyle2(resolvedAddress),
          className: "h-5 w-5 shrink-0 rounded-full"
        }
      ),
      /* @__PURE__ */ jsxs9("div", { className: "flex min-w-0 flex-col", children: [
        resolvedEnsName && /* @__PURE__ */ jsx11("span", { className: "truncate font-medium text-foreground", children: resolvedEnsName }),
        /* @__PURE__ */ jsx11(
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
import * as React8 from "react";
import {
  useAccount as useAccount2,
  useChainId as useChainId3,
  useConfig,
  useReadContracts,
  useSwitchChain as useSwitchChain2,
  useWriteContract as useWriteContract2
} from "wagmi";
import { waitForTransactionReceipt } from "wagmi/actions";
import {
  erc20Abi,
  formatUnits as formatUnits2,
  maxUint256,
  parseAbi as parseAbi2,
  parseUnits as parseUnits2
} from "viem";
import { Fragment as Fragment2, jsx as jsx12, jsxs as jsxs10 } from "react/jsx-runtime";
var approveAbi = parseAbi2([
  "function approve(address spender, uint256 amount)"
]);
var unlimitedThreshold = maxUint256 / 2n;
function getErrorMessage2(error) {
  const { shortMessage, message } = error ?? {};
  return shortMessage || message || "Something went wrong. Please try again.";
}
var shorten = (address) => `${address.slice(0, 6)}\u2026${address.slice(-4)}`;
function AllowanceTable({ items, className }) {
  const [rows, setRows] = React8.useState({});
  const [capping, setCapping] = React8.useState();
  const [capAmount, setCapAmount] = React8.useState("");
  const config = useConfig();
  const { address: account, chainId: walletChainId } = useAccount2();
  const currentChainId = useChainId3();
  const { switchChainAsync } = useSwitchChain2();
  const { writeContractAsync } = useWriteContract2();
  const resolved = items.map((item) => ({
    ...item,
    chainId: item.chainId ?? currentChainId
  }));
  const keyOf = (item) => `${item.chainId}:${item.token}:${item.spender}`;
  const contracts = resolved.flatMap((item) => {
    const base = { chainId: item.chainId, address: item.token, abi: erc20Abi };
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
  const reads = useReadContracts({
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
      const receipt = await waitForTransactionReceipt(config, {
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
    return /* @__PURE__ */ jsx12("p", { className: `text-sm text-muted-foreground ${className ?? ""}`.trim(), children: "Connect your wallet to see your token allowances." });
  }
  if (!items.length) {
    return /* @__PURE__ */ jsx12("p", { className: `text-sm text-muted-foreground ${className ?? ""}`.trim(), children: "No allowances to show." });
  }
  return /* @__PURE__ */ jsx12("div", { className, children: /* @__PURE__ */ jsxs10("table", { className: "w-full text-sm", children: [
    /* @__PURE__ */ jsx12("thead", { children: /* @__PURE__ */ jsxs10("tr", { className: "border-b text-left", children: [
      /* @__PURE__ */ jsx12("th", { className: "p-2 font-medium", children: "Spender" }),
      /* @__PURE__ */ jsx12("th", { className: "p-2 font-medium", children: "Token" }),
      /* @__PURE__ */ jsx12("th", { className: "p-2 font-medium", children: "Allowance" }),
      /* @__PURE__ */ jsx12("th", { className: "p-2 font-medium", children: "Actions" })
    ] }) }),
    /* @__PURE__ */ jsx12("tbody", { children: entries.map(({ item, key, allowance, symbol, decimals, failed }) => {
      const row = rows[key];
      const isPending = row?.status === "pending";
      const isCapping = capping === key;
      const capValue = decimals === void 0 || !/^\d*\.?\d+$|^\d+\.?$/.test(capAmount.trim()) ? void 0 : (() => {
        const [whole, fraction = ""] = capAmount.trim().split(".");
        return fraction.length > decimals ? void 0 : parseUnits2(
          `${whole || "0"}.${fraction || "0"}`,
          decimals
        );
      })();
      return /* @__PURE__ */ jsxs10("tr", { className: "border-b align-top", children: [
        /* @__PURE__ */ jsx12("td", { className: "p-2", children: item.spenderName ?? shorten(item.spender) }),
        /* @__PURE__ */ jsx12("td", { className: "p-2", children: symbol || shorten(item.token) }),
        /* @__PURE__ */ jsx12("td", { className: "p-2", children: allowance === void 0 || decimals === void 0 ? failed ? "Unavailable" : "Loading\u2026" : allowance >= unlimitedThreshold ? "Unlimited" : formatUnits2(allowance, decimals) }),
        /* @__PURE__ */ jsxs10("td", { className: "p-2", children: [
          /* @__PURE__ */ jsxs10("div", { className: "flex flex-wrap items-center gap-2", children: [
            /* @__PURE__ */ jsx12(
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
            /* @__PURE__ */ jsx12(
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
            isCapping && /* @__PURE__ */ jsxs10(Fragment2, { children: [
              /* @__PURE__ */ jsx12(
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
              /* @__PURE__ */ jsx12(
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
          /* @__PURE__ */ jsxs10("div", { className: "text-xs empty:hidden", "aria-live": "polite", children: [
            isPending && /* @__PURE__ */ jsx12("p", { className: "text-muted-foreground", children: "Waiting for confirmation\u2026" }),
            row?.status === "confirmed" && /* @__PURE__ */ jsx12("p", { children: "Confirmed." }),
            row?.status === "error" && /* @__PURE__ */ jsx12("p", { className: "break-words text-red-600", children: row.error })
          ] })
        ] })
      ] }, key);
    }) })
  ] }) });
}

// src/components/ApproveAndCallButton.tsx
import * as React9 from "react";
import {
  useAccount as useAccount3,
  useChainId as useChainId4,
  useConfig as useConfig2,
  useReadContract,
  useSwitchChain as useSwitchChain3,
  useWriteContract as useWriteContract3
} from "wagmi";
import { waitForTransactionReceipt as waitForTransactionReceipt2 } from "wagmi/actions";
import { parseAbi as parseAbi3 } from "viem";
import { jsx as jsx13, jsxs as jsxs11 } from "react/jsx-runtime";
var approveAbi2 = parseAbi3([
  "function approve(address spender, uint256 amount)"
]);
var allowanceAbi = parseAbi3([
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
  const config = useConfig2();
  const { address: account, chainId: walletChainId } = useAccount3();
  const currentChainId = useChainId4();
  const chainId = chainIdProp ?? currentChainId;
  const { switchChainAsync } = useSwitchChain3();
  const { writeContractAsync } = useWriteContract3();
  const allowance = useReadContract({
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
        const receipt = await waitForTransactionReceipt2(config, {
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
  return /* @__PURE__ */ jsxs11("div", { className: "flex flex-col gap-2", children: [
    /* @__PURE__ */ jsx13(
      Button,
      {
        type: "button",
        onClick: handleClick,
        disabled: disabled || !account || isBusy || allowance.isLoading,
        className,
        children: label
      }
    ),
    /* @__PURE__ */ jsxs11("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
      !account && /* @__PURE__ */ jsx13("p", { className: "text-muted-foreground", children: "Connect your wallet to continue." }),
      error && /* @__PURE__ */ jsx13("p", { className: "break-words text-red-600", children: error })
    ] })
  ] });
}

// src/components/ChainGuard.tsx
import * as React11 from "react";
import { AlertTriangle, Loader2 as Loader23, Wallet } from "lucide-react";
import { useAccount as useAccount4, useChains as useChains4, useSwitchChain as useSwitchChain4 } from "wagmi";

// src/components/TxStatus.tsx
import * as React10 from "react";
import {
  CheckCircle2,
  ExternalLink as ExternalLink2,
  Loader2 as Loader22,
  XCircle
} from "lucide-react";
import { useChainId as useChainId5, useChains as useChains3, useWaitForTransactionReceipt as useWaitForTransactionReceipt2 } from "wagmi";
import { jsx as jsx14, jsxs as jsxs12 } from "react/jsx-runtime";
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
  const currentChainId = useChainId5();
  const chains = useChains3();
  const resolvedChainId = chainId ?? currentChainId;
  const receipt = useWaitForTransactionReceipt2({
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
  return /* @__PURE__ */ jsx14(
    "div",
    {
      role: isFailed ? "alert" : "status",
      "aria-live": "polite",
      className: cn(
        "flex flex-col gap-2 rounded-lg border p-4 text-sm shadow-sm",
        variantClasses,
        className
      ),
      children: /* @__PURE__ */ jsxs12("div", { className: "flex items-start gap-2.5", children: [
        isPending && /* @__PURE__ */ jsx14(
          Loader22,
          {
            className: "mt-0.5 h-4 w-4 shrink-0 animate-spin text-muted-foreground",
            "aria-hidden": true
          }
        ),
        isConfirmed && /* @__PURE__ */ jsx14(
          CheckCircle2,
          {
            className: "mt-0.5 h-4 w-4 shrink-0 text-emerald-600",
            "aria-hidden": true
          }
        ),
        isFailed && /* @__PURE__ */ jsx14(
          XCircle,
          {
            className: "mt-0.5 h-4 w-4 shrink-0 text-red-600",
            "aria-hidden": true
          }
        ),
        /* @__PURE__ */ jsxs12("div", { className: "min-w-0 flex-1 space-y-1", children: [
          /* @__PURE__ */ jsx14("p", { className: "font-medium leading-snug", children: isConfirmed ? confirmedMessage : isFailed ? externalError ? "Transaction failed" : revertedMessage : pendingMessage }),
          isFailed && errorDetail && /* @__PURE__ */ jsx14("p", { className: "break-words text-xs text-red-600", children: errorDetail }),
          isConfirmed && receipt.data && /* @__PURE__ */ jsxs12("dl", { className: "flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground", children: [
            /* @__PURE__ */ jsxs12("div", { className: "flex items-center gap-1", children: [
              /* @__PURE__ */ jsx14("dt", { children: "Block:" }),
              /* @__PURE__ */ jsxs12("dd", { className: "font-mono text-foreground", children: [
                "#",
                receipt.data.blockNumber.toString()
              ] })
            ] }),
            /* @__PURE__ */ jsxs12("div", { className: "flex items-center gap-1", children: [
              /* @__PURE__ */ jsx14("dt", { children: "Gas used:" }),
              /* @__PURE__ */ jsx14("dd", { className: "font-mono text-foreground", children: receipt.data.gasUsed.toLocaleString("en-US") })
            ] })
          ] }),
          hash && /* @__PURE__ */ jsxs12("div", { className: "flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs text-muted-foreground", children: [
            /* @__PURE__ */ jsx14("span", { className: "font-mono", title: hash, children: formatShortHash(hash) }),
            txExplorerHref && /* @__PURE__ */ jsxs12(
              "a",
              {
                href: txExplorerHref,
                target: "_blank",
                rel: "noopener noreferrer",
                className: "inline-flex items-center gap-1 text-blue-500 underline underline-offset-2 hover:text-blue-600",
                children: [
                  /* @__PURE__ */ jsx14("span", { children: "View on explorer" }),
                  /* @__PURE__ */ jsx14(ExternalLink2, { className: "h-3 w-3", "aria-hidden": true })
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
import { Fragment as Fragment3, jsx as jsx15, jsxs as jsxs13 } from "react/jsx-runtime";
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
  const { address, isConnected, status, chainId: walletChainId } = useAccount4();
  const configChains = useChains4();
  const { switchChainAsync, isPending: isSwitchPending } = useSwitchChain4();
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
    return /* @__PURE__ */ jsx15(Fragment3, { children });
  }
  if (!walletConnected && !requireConnection) {
    return /* @__PURE__ */ jsx15(Fragment3, { children });
  }
  if (status === "reconnecting") {
    return /* @__PURE__ */ jsxs13(
      "div",
      {
        role: "status",
        "aria-live": "polite",
        className: cn(
          "flex items-center gap-2 rounded-lg border bg-card p-4 text-sm text-muted-foreground shadow-sm",
          className
        ),
        children: [
          /* @__PURE__ */ jsx15(Loader23, { className: "h-4 w-4 shrink-0 animate-spin", "aria-hidden": true }),
          /* @__PURE__ */ jsx15("span", { children: "Reconnecting wallet\u2026" })
        ]
      }
    );
  }
  if (!walletConnected && disconnectedFallback !== void 0) {
    return /* @__PURE__ */ jsx15(Fragment3, { children: disconnectedFallback });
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
    return /* @__PURE__ */ jsx15(Fragment3, { children: typeof fallback === "function" ? fallback(fallbackState) : fallback });
  }
  const defaultTitle = !walletConnected ? "Connect your wallet" : "Wrong network";
  const defaultDescription = !walletConnected ? "Connect your wallet to continue." : targetChains.length === 1 ? `Switch to ${targetChains[0].name} to continue.` : targetChains.length > 1 ? "Switch to a supported network to continue." : "No supported network is configured.";
  return /* @__PURE__ */ jsxs13(
    "div",
    {
      role: "status",
      "aria-live": "polite",
      className: cn(
        "flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs13("div", { className: "flex items-start gap-2.5", children: [
          !walletConnected ? /* @__PURE__ */ jsx15(
            Wallet,
            {
              className: "mt-0.5 h-5 w-5 shrink-0 text-muted-foreground",
              "aria-hidden": true
            }
          ) : /* @__PURE__ */ jsx15(
            AlertTriangle,
            {
              className: "mt-0.5 h-5 w-5 shrink-0 text-amber-500",
              "aria-hidden": true
            }
          ),
          /* @__PURE__ */ jsxs13("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsx15("h3", { className: "text-sm font-semibold leading-none", children: title ?? defaultTitle }),
            /* @__PURE__ */ jsx15("p", { className: "text-sm text-muted-foreground", children: description ?? defaultDescription })
          ] })
        ] }),
        walletConnected && targetChains.length > 0 && /* @__PURE__ */ jsx15("div", { className: "flex flex-wrap gap-2", children: targetChains.map((target) => {
          const isTargetSwitching = switchingChainId === target.id;
          return /* @__PURE__ */ jsxs13(
            Button,
            {
              type: "button",
              size: "sm",
              onClick: () => handleSwitchChain(target.id),
              disabled: isPending,
              className: "gap-2",
              children: [
                isTargetSwitching && /* @__PURE__ */ jsx15(Loader23, { className: "h-4 w-4 animate-spin", "aria-hidden": true }),
                isTargetSwitching ? `Switching to ${target.name}\u2026` : `Switch to ${target.name}`
              ]
            },
            target.id
          );
        }) }),
        error && /* @__PURE__ */ jsx15("p", { role: "alert", className: "break-words text-sm text-red-600", children: error })
      ]
    }
  );
}

// src/components/CryptoCheckout.tsx
import * as React12 from "react";
import {
  useAccount as useAccount5,
  useChainId as useChainId6,
  useChains as useChains5,
  useSendTransaction as useSendTransaction2,
  useSwitchChain as useSwitchChain5,
  useWaitForTransactionReceipt as useWaitForTransactionReceipt3,
  useWriteContract as useWriteContract4
} from "wagmi";
import {
  formatUnits as formatUnits3,
  isAddress as isAddress4,
  parseAbi as parseAbi4,
  parseUnits as parseUnits3,
  zeroAddress as zeroAddress3
} from "viem";
import { jsx as jsx16, jsxs as jsxs14 } from "react/jsx-runtime";
var transferAbi2 = parseAbi4(["function transfer(address to, uint256 amount)"]);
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
  const priceValue = parseUnits3(priceString, 18);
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
  const { address: account, chainId: walletChainId } = useAccount5();
  const currentChainId = useChainId6();
  const configChains = useChains5();
  const { switchChainAsync } = useSwitchChain5();
  const { sendTransactionAsync } = useSendTransaction2();
  const { writeContractAsync } = useWriteContract4();
  const receipt = useWaitForTransactionReceipt3({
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
  const isRecipientValid = isAddress4(recipient) && recipient !== zeroAddress3;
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
  return /* @__PURE__ */ jsxs14(Drawer, { children: [
    /* @__PURE__ */ jsx16(DrawerTrigger, { asChild: true, children: trigger ?? /* @__PURE__ */ jsx16(
      Button,
      {
        type: "button",
        size: "sm",
        className: cn("flex items-center gap-2", className),
        children: /* @__PURE__ */ jsx16("span", { children: "Pay with crypto" })
      }
    ) }),
    /* @__PURE__ */ jsx16(DrawerContent, { className: "max-h-[90dvh]", children: /* @__PURE__ */ jsxs14("div", { className: "mx-auto w-full max-w-sm overflow-y-auto", children: [
      /* @__PURE__ */ jsxs14(DrawerHeader, { className: "space-y-4", children: [
        /* @__PURE__ */ jsx16(DrawerTitle, { children: title }),
        /* @__PURE__ */ jsx16(DrawerDescription, { asChild: true, children: /* @__PURE__ */ jsx16("div", { children: description ?? (isUsd ? `Total: ${priceLabel}` : `Amount due: ${priceLabel}`) }) })
      ] }),
      /* @__PURE__ */ jsxs14("div", { className: "flex flex-col gap-6 p-4", children: [
        /* @__PURE__ */ jsx16("h3", { className: "text-lg font-semibold", children: "Select Chain" }),
        /* @__PURE__ */ jsx16("div", { className: "flex flex-wrap gap-2", children: chains.map(({ id, name }) => {
          const Logo = chainLogos2[id];
          const isSelected = id === chain?.id;
          return /* @__PURE__ */ jsxs14(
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
                Logo && /* @__PURE__ */ jsx16(Logo, { className: "h-5 w-5", "aria-hidden": true }),
                name
              ]
            },
            id
          );
        }) }),
        /* @__PURE__ */ jsxs14(
          Select,
          {
            value: currency?.id ?? "",
            onValueChange: setCurrencyId,
            disabled: isBusy,
            children: [
              /* @__PURE__ */ jsx16(SelectTrigger, { className: "w-full", "aria-label": "Currency", children: /* @__PURE__ */ jsx16(SelectValue, { placeholder: "Currency" }) }),
              /* @__PURE__ */ jsx16(SelectContent, { children: currencies.map(({ id, name, symbol }) => /* @__PURE__ */ jsxs14(SelectItem, { value: id, children: [
                name,
                " (",
                symbol,
                ")"
              ] }, id)) })
            ]
          }
        ),
        currency && value && /* @__PURE__ */ jsxs14("div", { className: "flex flex-col gap-1 rounded-md border p-3", children: [
          /* @__PURE__ */ jsx16("span", { className: "text-sm text-muted-foreground", children: "You pay" }),
          /* @__PURE__ */ jsxs14(
            "span",
            {
              className: "text-2xl font-semibold",
              "data-testid": "checkout-amount",
              children: [
                formatUnits3(value, currency.decimals),
                " ",
                currency.symbol
              ]
            }
          ),
          isUsd && /* @__PURE__ */ jsxs14("span", { className: "text-sm text-muted-foreground", children: [
            "\u2248 ",
            priceLabel,
            " USD"
          ] })
        ] }),
        paymentUri && /* @__PURE__ */ jsxs14("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ jsx16("label", { htmlFor: uriId, className: "text-sm font-medium", children: "Payment link" }),
          /* @__PURE__ */ jsxs14("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsx16(
              "input",
              {
                id: uriId,
                readOnly: true,
                value: paymentUri,
                onFocus: (event) => event.target.select(),
                className: "flex h-10 w-full min-w-0 rounded-md border border-input bg-muted px-3 py-2 font-mono text-xs ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              }
            ),
            /* @__PURE__ */ jsx16(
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
          /* @__PURE__ */ jsx16("p", { className: "text-xs text-muted-foreground", children: "Open it in a wallet app to pay from another device." })
        ] }),
        /* @__PURE__ */ jsxs14("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
          hint && /* @__PURE__ */ jsx16("p", { className: "text-muted-foreground", children: hint }),
          error && /* @__PURE__ */ jsx16("p", { className: "break-words text-red-600", children: error }),
          payment && /* @__PURE__ */ jsxs14("p", { children: [
            receipt.isSuccess ? "Payment confirmed. Thank you!" : receipt.isError ? "Your payment failed or could not be confirmed." : "Payment sent. Waiting for confirmation\u2026",
            " ",
            explorerUrl && /* @__PURE__ */ jsx16(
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
      /* @__PURE__ */ jsxs14(DrawerFooter, { children: [
        /* @__PURE__ */ jsx16(
          Button,
          {
            type: "button",
            onClick: handlePay,
            disabled: !isRecipientValid || !account || !value || isBusy,
            children: isSending ? "Confirm in your wallet\u2026" : receipt.isSuccess ? "Paid" : isPaid ? "Confirming\u2026" : currency && value ? `Pay ${formatUnits3(value, currency.decimals)} ${currency.symbol}` : "Pay"
          }
        ),
        /* @__PURE__ */ jsx16(DrawerClose, { asChild: true, children: /* @__PURE__ */ jsx16(Button, { type: "button", variant: "outline", children: payment ? "Close" : "Cancel" }) })
      ] })
    ] }) })
  ] });
}

// src/components/GasFeePreview.tsx
import { AlertCircle as AlertCircle2, Fuel, Loader2 as Loader24, RefreshCw } from "lucide-react";
import {
  useAccount as useAccount6,
  useChainId as useChainId7,
  useChains as useChains6,
  useEstimateFeesPerGas,
  useEstimateGas
} from "wagmi";
import { formatUnits as formatUnits4 } from "viem";
import { jsx as jsx17, jsxs as jsxs15 } from "react/jsx-runtime";
function formatNativeFee(wei, decimals, symbol) {
  if (wei === 0n) return `0 ${symbol}`;
  const raw = formatUnits4(wei, decimals);
  const numeric = Number(raw);
  if (!Number.isFinite(numeric)) return `${raw} ${symbol}`;
  if (numeric > 0 && numeric < 1e-6) {
    return `< 0.000001 ${symbol}`;
  }
  const fixed = numeric.toFixed(6).replace(/\.?0+$/, "");
  return `${fixed} ${symbol}`;
}
function formatUsdFee(wei, decimals, usdPrice) {
  const nativeAmount = Number(formatUnits4(wei, decimals));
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
  const { address: connectedAccount } = useAccount6();
  const currentChainId = useChainId7();
  const chains = useChains6();
  const resolvedChainId = chainId ?? currentChainId;
  const resolvedAccount = accountOverride ?? connectedAccount;
  const hasRequest = enabled && Boolean(to || data);
  const isQueryEnabled = hasRequest && Boolean(resolvedAccount);
  const gasEstimate = useEstimateGas({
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
  const feeEstimate = useEstimateFeesPerGas({
    chainId: resolvedChainId,
    query: {
      enabled: isQueryEnabled,
      retry: false
    }
  });
  const isEip1559Unsupported = feeEstimate.isError && (feeEstimate.error?.name === "Eip1559FeesNotSupportedError" || /eip-1559/i.test(feeEstimate.error?.message ?? ""));
  const legacyFeeEstimate = useEstimateFeesPerGas({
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
  return /* @__PURE__ */ jsxs15(
    "div",
    {
      role: isError ? "alert" : "status",
      "aria-live": "polite",
      className: cn(
        "flex flex-col gap-1.5 rounded-lg border bg-card px-3.5 py-2.5 text-sm text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs15("div", { className: "flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsxs15("div", { className: "flex items-center gap-1.5 text-muted-foreground", children: [
            /* @__PURE__ */ jsx17(Fuel, { className: "h-4 w-4 shrink-0", "aria-hidden": true }),
            /* @__PURE__ */ jsx17("span", { children: label })
          ] }),
          /* @__PURE__ */ jsxs15("div", { className: "flex items-center gap-1.5", children: [
            !resolvedAccount && /* @__PURE__ */ jsx17("span", { className: "text-xs text-muted-foreground", children: "Connect wallet to estimate" }),
            resolvedAccount && isLoading && /* @__PURE__ */ jsxs15("span", { className: "inline-flex items-center gap-1.5 text-xs text-muted-foreground", children: [
              /* @__PURE__ */ jsx17(Loader24, { className: "h-3.5 w-3.5 animate-spin", "aria-hidden": true }),
              /* @__PURE__ */ jsx17("span", { children: "Estimating\u2026" })
            ] }),
            resolvedAccount && !isLoading && !isError && totalFeeWei !== void 0 && /* @__PURE__ */ jsxs15("div", { className: "flex items-baseline gap-1.5 font-medium", children: [
              /* @__PURE__ */ jsx17("span", { className: "font-mono", children: formatNativeFee(totalFeeWei, decimals, symbol) }),
              showUsd && /* @__PURE__ */ jsxs15("span", { className: "text-xs font-normal text-muted-foreground", children: [
                "(~",
                formatUsdFee(totalFeeWei, decimals, nativeTokenUsdPrice),
                ")"
              ] })
            ] }),
            showRefresh && resolvedAccount && /* @__PURE__ */ jsx17(
              Button,
              {
                type: "button",
                variant: "ghost",
                size: "icon",
                onClick: handleRefresh,
                disabled: isRefreshing,
                "aria-label": "Refresh gas estimate",
                className: "h-7 w-7",
                children: /* @__PURE__ */ jsx17(
                  RefreshCw,
                  {
                    className: cn("h-3.5 w-3.5", isRefreshing && "animate-spin"),
                    "aria-hidden": true
                  }
                )
              }
            )
          ] })
        ] }),
        !isLoading && !isError && showGasUnits && gasUnits !== void 0 && /* @__PURE__ */ jsxs15("p", { className: "text-xs text-muted-foreground", children: [
          "Gas limit: ",
          /* @__PURE__ */ jsx17("span", { className: "font-mono", children: gasUnits.toLocaleString("en-US") }),
          " gas"
        ] }),
        isError && activeError && /* @__PURE__ */ jsxs15("div", { className: "flex items-start gap-1.5 text-xs text-red-600", children: [
          /* @__PURE__ */ jsx17(AlertCircle2, { className: "mt-0.5 h-3.5 w-3.5 shrink-0", "aria-hidden": true }),
          /* @__PURE__ */ jsxs15("p", { className: "break-words", children: [
            "Unable to estimate fee: ",
            getWalletErrorMessage(activeError)
          ] })
        ] })
      ]
    }
  );
}

// src/components/SiweButton.tsx
import * as React13 from "react";
import { Loader2 as Loader25, LogOut, ShieldCheck } from "lucide-react";
import { getAddress as getAddress3, isAddress as isAddress5 } from "viem";
import { useAccount as useAccount7, useChainId as useChainId8, useSignMessage } from "wagmi";
import { jsx as jsx18, jsxs as jsxs16 } from "react/jsx-runtime";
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
  if (!isAddress5(address, { strict: false })) {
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
  const checksummedAddress = getAddress3(address);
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
  const { address, isConnected, chainId: walletChainId } = useAccount7();
  const currentChainId = useChainId8();
  const { signMessageAsync } = useSignMessage();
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
      const checksummedAddress = getAddress3(address);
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
    return /* @__PURE__ */ jsx18("div", { className: cn("inline-flex flex-col gap-1.5", className), children: /* @__PURE__ */ jsx18(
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
  return /* @__PURE__ */ jsxs16("div", { className: cn("inline-flex flex-col gap-1.5", className), children: [
    isSignedIn ? /* @__PURE__ */ jsxs16("div", { className: "inline-flex items-center gap-2", children: [
      /* @__PURE__ */ jsxs16("span", { className: "inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400", children: [
        /* @__PURE__ */ jsx18(ShieldCheck, { className: "h-4 w-4", "aria-hidden": true }),
        /* @__PURE__ */ jsx18("span", { className: "font-mono", title: getAddress3(address), children: truncateAddress3(getAddress3(address)) })
      ] }),
      /* @__PURE__ */ jsxs16(
        Button,
        {
          type: "button",
          variant: "outline",
          size,
          onClick: handleSignOut,
          disabled: disabled || isBusy,
          className: cn("gap-1.5", buttonClassName),
          children: [
            isBusy ? /* @__PURE__ */ jsx18(Loader25, { className: "h-4 w-4 animate-spin", "aria-hidden": true }) : /* @__PURE__ */ jsx18(LogOut, { className: "h-4 w-4", "aria-hidden": true }),
            /* @__PURE__ */ jsx18("span", { children: signOutLabel })
          ]
        }
      )
    ] }) : /* @__PURE__ */ jsxs16(
      Button,
      {
        type: "button",
        variant,
        size,
        onClick: handleSignIn,
        disabled: disabled || isBusy,
        className: cn("gap-2", buttonClassName),
        children: [
          isBusy && /* @__PURE__ */ jsx18(Loader25, { className: "h-4 w-4 animate-spin", "aria-hidden": true }),
          /* @__PURE__ */ jsx18("span", { children: isBusy ? "Signing in\u2026" : signInLabel })
        ]
      }
    ),
    /* @__PURE__ */ jsx18("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: error && /* @__PURE__ */ jsx18("p", { role: "alert", className: "break-words text-red-600", children: error }) })
  ] });
}

// src/components/SplitPaymentDrawer.tsx
import * as React14 from "react";
import {
  useAccount as useAccount8,
  useChainId as useChainId9,
  useChains as useChains7,
  useConfig as useConfig3,
  useSendTransaction as useSendTransaction3,
  useSwitchChain as useSwitchChain6,
  useWriteContract as useWriteContract5
} from "wagmi";
import { waitForTransactionReceipt as waitForTransactionReceipt3 } from "wagmi/actions";
import {
  formatUnits as formatUnits5,
  isAddress as isAddress6,
  parseAbi as parseAbi5,
  zeroAddress as zeroAddress4
} from "viem";
import { jsx as jsx19, jsxs as jsxs17 } from "react/jsx-runtime";
var transferAbi3 = parseAbi5(["function transfer(address to, uint256 amount)"]);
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
    if (!isAddress6(address) || address === zeroAddress4) {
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
  const config = useConfig3();
  const { address: account, chainId: walletChainId } = useAccount8();
  const currentChainId = useChainId9();
  const configChains = useChains7();
  const { switchChainAsync } = useSwitchChain6();
  const { sendTransactionAsync } = useSendTransaction3();
  const { writeContractAsync } = useWriteContract5();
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
      waitForTransactionReceipt3(config, { hash, chainId }).then(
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
  return /* @__PURE__ */ jsxs17(Drawer, { children: [
    /* @__PURE__ */ jsx19(DrawerTrigger, { asChild: true, children: trigger ?? /* @__PURE__ */ jsx19(
      Button,
      {
        type: "button",
        size: "sm",
        variant: "outline",
        className: cn("flex items-center gap-2", className),
        children: /* @__PURE__ */ jsx19("span", { children: "Split Payment" })
      }
    ) }),
    /* @__PURE__ */ jsx19(DrawerContent, { className: "max-h-[90dvh]", children: /* @__PURE__ */ jsxs17("div", { className: "mx-auto w-full max-w-sm overflow-y-auto", children: [
      /* @__PURE__ */ jsxs17(DrawerHeader, { className: "space-y-4", children: [
        /* @__PURE__ */ jsx19(DrawerTitle, { children: title }),
        /* @__PURE__ */ jsx19(DrawerDescription, { asChild: true, children: /* @__PURE__ */ jsx19("div", { children: description }) })
      ] }),
      /* @__PURE__ */ jsxs17("div", { className: "flex flex-col gap-6 p-4", children: [
        /* @__PURE__ */ jsx19("h3", { className: "text-lg font-semibold", children: "Select Chain" }),
        /* @__PURE__ */ jsx19("div", { className: "flex flex-wrap gap-2", children: chains.map(({ id, name }) => {
          const Logo = chainLogos3[id];
          const isSelected = id === (run?.chainId ?? chain?.id);
          return /* @__PURE__ */ jsxs17(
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
                Logo && /* @__PURE__ */ jsx19(Logo, { className: "h-5 w-5", "aria-hidden": true }),
                name
              ]
            },
            id
          );
        }) }),
        /* @__PURE__ */ jsxs17(
          Select,
          {
            value: (run?.currency ?? currency)?.id ?? "",
            onValueChange: setCurrencyId,
            disabled: isLocked,
            children: [
              /* @__PURE__ */ jsx19(SelectTrigger, { className: "w-full", "aria-label": "Currency", children: /* @__PURE__ */ jsx19(SelectValue, { placeholder: "Currency" }) }),
              /* @__PURE__ */ jsx19(SelectContent, { children: (run ? [run.currency] : currencies).map(
                ({ id, name, symbol }) => /* @__PURE__ */ jsxs17(SelectItem, { value: id, children: [
                  name,
                  " (",
                  symbol,
                  ")"
                ] }, id)
              ) })
            ]
          }
        ),
        fixedAmount === void 0 && /* @__PURE__ */ jsxs17("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ jsx19("label", { htmlFor: amountId, className: "text-sm font-medium", children: "Total amount" }),
          /* @__PURE__ */ jsx19(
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
        split.bps && /* @__PURE__ */ jsxs17("div", { className: "flex flex-col gap-2", children: [
          /* @__PURE__ */ jsx19("h3", { className: "text-sm font-medium", children: "Breakdown" }),
          /* @__PURE__ */ jsx19("ul", { className: "flex flex-col divide-y rounded-md border", children: recipients.map(({ address, label }, index) => {
            const transfer = transfers[index];
            const status = getStatus(index);
            const value = amounts[index];
            return /* @__PURE__ */ jsxs17(
              "li",
              {
                className: "flex flex-col gap-1 p-3 text-sm",
                "aria-label": `Recipient ${index + 1}`,
                children: [
                  /* @__PURE__ */ jsxs17("div", { className: "flex items-center justify-between gap-2", children: [
                    /* @__PURE__ */ jsx19("span", { className: "truncate font-medium", title: address, children: label ?? shortenAddress(address) }),
                    /* @__PURE__ */ jsx19("span", { className: "shrink-0 text-muted-foreground", children: formatBps(split.bps[index]) })
                  ] }),
                  /* @__PURE__ */ jsxs17("div", { className: "flex items-center justify-between gap-2", children: [
                    /* @__PURE__ */ jsx19("span", { children: shown && value !== void 0 ? `${formatUnits5(value, shown.currency.decimals)} ${shown.currency.symbol}` : "\u2014" }),
                    /* @__PURE__ */ jsxs17(
                      "span",
                      {
                        className: cn(
                          "flex shrink-0 items-center gap-2",
                          statusClasses[status]
                        ),
                        children: [
                          statusLabels[status],
                          transfer?.hash && explorerUrl && /* @__PURE__ */ jsx19(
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
                  transfer?.error && /* @__PURE__ */ jsx19("p", { className: "break-words text-xs text-red-600", children: transfer.error })
                ]
              },
              index
            );
          }) })
        ] }),
        /* @__PURE__ */ jsxs17("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
          hint && /* @__PURE__ */ jsx19("p", { className: "text-muted-foreground", children: hint }),
          error && /* @__PURE__ */ jsx19("p", { className: "break-words text-red-600", children: error }),
          run && /* @__PURE__ */ jsx19("p", { children: allConfirmed ? "Every payment is confirmed. Thank you! \u{1F680}" : pendingCount ? "Waiting for confirmations\u2026" : hasFailed ? "Some payments failed. You can retry them." : null })
        ] })
      ] }),
      /* @__PURE__ */ jsxs17(DrawerFooter, { children: [
        /* @__PURE__ */ jsx19(
          Button,
          {
            type: "button",
            onClick: handleSend,
            disabled: Boolean(split.error) || !account || isSending || isDone || !run && (!total || isTooSmall),
            children: isSending ? "Confirm in your wallet\u2026" : allConfirmed ? "Sent" : run && toSend.length ? `Retry ${toSend.length} remaining payment${toSend.length === 1 ? "" : "s"}` : isDone ? "Waiting for confirmations\u2026" : shown ? `Send ${formatUnits5(shown.total, shown.currency.decimals)} ${shown.currency.symbol}` : "Send"
          }
        ),
        /* @__PURE__ */ jsx19(DrawerClose, { asChild: true, children: /* @__PURE__ */ jsx19(Button, { type: "button", variant: "outline", children: run ? "Close" : "Cancel" }) })
      ] })
    ] }) })
  ] });
}

// src/components/TokenAmountInput.tsx
import * as React15 from "react";
import {
  useAccount as useAccount9,
  useBalance,
  useChainId as useChainId10,
  useChains as useChains8,
  useReadContract as useReadContract2
} from "wagmi";
import { erc20Abi as erc20Abi2, formatUnits as formatUnits6 } from "viem";
import { jsx as jsx20, jsxs as jsxs18 } from "react/jsx-runtime";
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
  const { address: account } = useAccount9();
  const currentChainId = useChainId10();
  const configChains = useChains8();
  const chainId = chainIdProp ?? currentChainId;
  const chain = configChains.find(({ id }) => id === chainId);
  const currencies = chain ? getChainCurrencies(chain, offeredCurrencies) : [];
  const currency = currencies.length === 1 ? currencies[0] : currencies.find(({ id }) => id === currencyId);
  const nativeBalance = useBalance({
    address: account,
    chainId,
    query: { enabled: !!account && !!currency && !currency.address }
  });
  const tokenBalance = useReadContract2({
    chainId,
    address: currency?.address,
    abi: erc20Abi2,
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
  return /* @__PURE__ */ jsxs18("div", { className: cn("flex flex-col gap-2", className), children: [
    /* @__PURE__ */ jsxs18(
      Select,
      {
        value: currency?.id ?? "",
        onValueChange: setCurrencyId,
        disabled,
        children: [
          /* @__PURE__ */ jsx20(SelectTrigger, { className: "w-full", "aria-label": "Currency", children: /* @__PURE__ */ jsx20(SelectValue, { placeholder: "Currency" }) }),
          /* @__PURE__ */ jsx20(SelectContent, { children: currencies.map(({ id, name, symbol }) => /* @__PURE__ */ jsxs18(SelectItem, { value: id, children: [
            name,
            " (",
            symbol,
            ")"
          ] }, id)) })
        ]
      }
    ),
    /* @__PURE__ */ jsxs18("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsx20("label", { htmlFor: amountId, className: "text-sm font-medium", children: label }),
      currency && balance !== void 0 && /* @__PURE__ */ jsxs18("span", { className: "text-sm text-muted-foreground", children: [
        "Balance: ",
        formatUnits6(balance, currency.decimals),
        " ",
        currency.symbol
      ] })
    ] }),
    /* @__PURE__ */ jsxs18("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsx20(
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
      /* @__PURE__ */ jsx20(
        Button,
        {
          type: "button",
          variant: "outline",
          onClick: () => currency && balance !== void 0 && onValueChange(formatUnits6(balance, currency.decimals)),
          disabled: disabled || !currency || balance === void 0,
          children: "Max"
        }
      )
    ] }),
    /* @__PURE__ */ jsxs18("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
      hint && /* @__PURE__ */ jsx20("p", { className: "text-muted-foreground", children: hint }),
      error && /* @__PURE__ */ jsx20("p", { id: errorId, className: "break-words text-red-600", children: error })
    ] })
  ] });
}

// src/components/TokenGate.tsx
import * as React16 from "react";
import {
  useAccount as useAccount10,
  useChains as useChains9,
  useReadContracts as useReadContracts2,
  useSwitchChain as useSwitchChain7
} from "wagmi";
import {
  formatUnits as formatUnits7,
  isAddressEqual,
  parseAbi as parseAbi6
} from "viem";
import { Fragment as Fragment4, jsx as jsx21, jsxs as jsxs19 } from "react/jsx-runtime";
var erc20Abi3 = parseAbi6([
  "function balanceOf(address owner) view returns (uint256)"
]);
var erc721Abi = parseAbi6([
  "function balanceOf(address owner) view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)"
]);
var erc1155Abi = parseAbi6([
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
      return requirement.decimals !== void 0 && requirement.symbol ? `${formatUnits7(minBalance, requirement.decimals)} ${requirement.symbol}` : `${minBalance} of token ${requirement.address}`;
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
  const { address, chainId: walletChainId, isConnected } = useAccount10();
  const configChains = useChains9();
  const { switchChainAsync } = useSwitchChain7();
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
  const reads = useReadContracts2({
    contracts,
    query: { enabled: canRead && requirements.length > 0 }
  });
  const results = requirements.map((requirement, index) => {
    const read = reads.data?.[index];
    let balance;
    if (read?.status === "success") {
      balance = requirement.type === "erc721" && requirement.tokenId !== void 0 ? address && isAddressEqual(read.result, address) ? 1n : 0n : read.result;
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
  if (status === "unlocked") return /* @__PURE__ */ jsx21(Fragment4, { children });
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
    return /* @__PURE__ */ jsx21(Fragment4, { children: typeof custom === "function" ? custom(state) : custom });
  }
  return /* @__PURE__ */ jsxs19(
    "div",
    {
      className: cn(
        "flex flex-col gap-3 rounded-lg border bg-background p-4 text-sm",
        className
      ),
      role: status === "loading" ? "status" : void 0,
      "aria-live": "polite",
      children: [
        status === "disconnected" && /* @__PURE__ */ jsx21("p", { className: "text-muted-foreground", children: "Connect your wallet to unlock this content." }),
        status === "wrongChain" && /* @__PURE__ */ jsxs19(Fragment4, { children: [
          /* @__PURE__ */ jsxs19("p", { className: "text-muted-foreground", children: [
            "Switch to ",
            requiredChainName,
            " to unlock this content."
          ] }),
          /* @__PURE__ */ jsxs19(Button, { type: "button", size: "sm", onClick: switchChain, children: [
            "Switch to ",
            requiredChainName
          ] })
        ] }),
        status === "loading" && /* @__PURE__ */ jsx21("p", { className: "text-muted-foreground", children: "Checking access\u2026" }),
        status === "locked" && /* @__PURE__ */ jsxs19(Fragment4, { children: [
          /* @__PURE__ */ jsx21("p", { className: "font-medium", children: "This content is locked." }),
          requirements.length > 0 && !requirementsMet ? /* @__PURE__ */ jsxs19("div", { className: "flex flex-col gap-1", children: [
            /* @__PURE__ */ jsx21("p", { className: "text-muted-foreground", children: requirements.length === 1 ? "To unlock it, hold:" : mode === "all" ? "To unlock it, hold all of:" : "To unlock it, hold any of:" }),
            /* @__PURE__ */ jsx21("ul", { className: "list-disc pl-5", children: results.map(({ requirement, met }, index) => /* @__PURE__ */ jsxs19(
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
          ] }) : /* @__PURE__ */ jsx21("p", { className: "text-muted-foreground", children: "Your wallet doesn't meet the requirements to access it." })
        ] }),
        error && /* @__PURE__ */ jsx21("p", { className: "break-words text-red-600", children: error })
      ]
    }
  );
}
export {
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
};
