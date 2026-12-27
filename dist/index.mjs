"use client";
import {
  createTicketCode,
  defaultCurrencies,
  formatSignedContentMessage,
  formatTicketMessage,
  getChainCurrencies,
  getMerkleShardName,
  isSignedBy,
  parseAmount,
  rankSupporters,
  verifyMerkleClaim,
  verifyTicket
} from "./chunk-SKYEGNSF.mjs";
import {
  qr_default
} from "./chunk-C4MF46BP.mjs";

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
  parseUnits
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
        return fraction.length > decimals ? void 0 : parseUnits(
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
  parseUnits as parseUnits2,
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
  const priceValue = parseUnits2(priceString, 18);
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

// src/components/DelegateVotes.tsx
import * as React18 from "react";
import { useAccount as useAccount12, useChainId as useChainId11, useReadContracts as useReadContracts3 } from "wagmi";
import {
  erc20Abi as erc20Abi4,
  isAddressEqual as isAddressEqual2,
  parseAbi as parseAbi7,
  zeroAddress as zeroAddress5
} from "viem";

// src/format.ts
import { formatUnits as formatUnits8 } from "viem";
function formatAmount(value, decimals, maxDecimals = 6) {
  const isNegative = value < 0n;
  const [whole, fraction = ""] = formatUnits8(
    isNegative ? -value : value,
    decimals
  ).split(".");
  const shown = fraction.slice(0, maxDecimals).replace(/0+$/, "");
  const sign = isNegative ? "-" : "";
  if (value !== 0n && whole === "0" && !shown) {
    return `${sign}<0.${"0".repeat(maxDecimals - 1)}1`;
  }
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}${grouped}${shown ? `.${shown}` : ""}`;
}
function shortenAddress2(address) {
  return `${address.slice(0, 6)}\u2026${address.slice(-4)}`;
}
function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  if (seconds < 60) return "less than a minute";
  const parts = [];
  let rest = seconds;
  for (const [unit, size] of [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60]
  ]) {
    const count = Math.floor(rest / size);
    rest -= count * size;
    if (count) parts.push(`${count} ${unit}${count === 1 ? "" : "s"}`);
    if (parts.length === 2 || parts.length === 1 && !count) break;
  }
  return parts.join(" ");
}
function formatDateTime(seconds) {
  return new Date(seconds * 1e3).toLocaleString(void 0, {
    dateStyle: "medium",
    timeStyle: "short"
  });
}
function formatDate(seconds) {
  return new Date(seconds * 1e3).toLocaleDateString(void 0, {
    dateStyle: "medium"
  });
}

// src/useContractAction.ts
import * as React17 from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAccount as useAccount11, useConfig as useConfig4, useSwitchChain as useSwitchChain8, useWriteContract as useWriteContract6 } from "wagmi";
import { waitForTransactionReceipt as waitForTransactionReceipt4 } from "wagmi/actions";
function useContractAction(chainId) {
  const [step, setStep] = React17.useState("idle");
  const [error, setError] = React17.useState("");
  const [hash, setHash] = React17.useState();
  const isRunning = React17.useRef(false);
  const config = useConfig4();
  const { chainId: walletChainId } = useAccount11();
  const { switchChainAsync } = useSwitchChain8();
  const { writeContractAsync } = useWriteContract6();
  const run = async (request) => {
    if (isRunning.current) return void 0;
    isRunning.current = true;
    setError("");
    setHash(void 0);
    try {
      if (walletChainId !== chainId) {
        setStep("switching");
        await switchChainAsync({ chainId });
      }
      setStep("signing");
      const sentHash = typeof request === "function" ? await request() : await writeContractAsync({
        chainId,
        ...request
      });
      setHash(sentHash);
      setStep("confirming");
      let replacement;
      const receipt = await waitForTransactionReceipt4(config, {
        chainId,
        hash: sentHash,
        // Speeding a transaction up is fine, but one that was canceled or
        // swapped for something else also ends in a successful receipt.
        onReplaced: ({ reason }) => {
          if (reason !== "repriced") replacement = reason;
        }
      });
      if (replacement) {
        throw new Error("The transaction was canceled in your wallet.");
      }
      if (receipt.status !== "success") {
        throw new Error("The transaction failed.");
      }
      setHash(receipt.transactionHash);
      return receipt.transactionHash;
    } catch (error2) {
      setError(getWalletErrorMessage(error2));
      return void 0;
    } finally {
      isRunning.current = false;
      setStep("idle");
    }
  };
  return { run, step, error, hash, isBusy: step !== "idle" };
}
function useRefreshReads() {
  const queryClient = useQueryClient();
  return React17.useCallback(
    () => Promise.all(
      ["readContract", "readContracts", "balance", "simulateContract"].map(
        (key) => queryClient.invalidateQueries({ queryKey: [key] })
      )
    ),
    [queryClient]
  );
}
function getActionLabel(step, idleLabel) {
  switch (step) {
    case "switching":
      return "Switching network\u2026";
    case "signing":
      return "Confirm in your wallet\u2026";
    case "confirming":
      return "Waiting for confirmation\u2026";
    default:
      return idleLabel;
  }
}

// src/components/DelegateVotes.tsx
import { Fragment as Fragment5, jsx as jsx22, jsxs as jsxs20 } from "react/jsx-runtime";
var votesAbi = parseAbi7([
  "function delegates(address account) view returns (address)",
  "function getVotes(address account) view returns (uint256)",
  // What UNI, COMP and other tokens from before the standard call it.
  "function getCurrentVotes(address account) view returns (uint96)",
  "function delegate(address delegatee)"
]);
function DelegateVotes({
  token,
  chainId: chainIdProp,
  delegates,
  title = "Your voting power",
  onDelegated,
  className
}) {
  const { address: account } = useAccount12();
  const currentChainId = useChainId11();
  const chainId = chainIdProp ?? currentChainId;
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();
  const [isChoosing, setIsChoosing] = React18.useState(false);
  const [chosen, setChosen] = React18.useState(null);
  const [target, setTarget] = React18.useState();
  const base = { chainId, address: token };
  const reads = useReadContracts3({
    contracts: [
      { ...base, abi: erc20Abi4, functionName: "symbol" },
      { ...base, abi: erc20Abi4, functionName: "decimals" },
      { ...base, abi: erc20Abi4, functionName: "balanceOf", args: [account] },
      { ...base, abi: votesAbi, functionName: "delegates", args: [account] },
      { ...base, abi: votesAbi, functionName: "getVotes", args: [account] },
      {
        ...base,
        abi: votesAbi,
        functionName: "getCurrentVotes",
        args: [account]
      }
    ],
    query: { enabled: !!account }
  });
  const symbol = reads.data?.[0].result ?? "tokens";
  const decimals = reads.data?.[1].result ?? 18;
  const balance = reads.data?.[2].result;
  const delegate = reads.data?.[3].result;
  const votes = reads.data?.[4].result ?? reads.data?.[5].result;
  const isReady = balance !== void 0 && delegate !== void 0 && votes !== void 0;
  const isDelegated = !!delegate && delegate !== zeroAddress5;
  const isSelf = isDelegated && !!account && isAddressEqual2(delegate, account);
  const handleDelegate = async (delegatee) => {
    setTarget(delegatee);
    const hash = await action.run({
      ...base,
      abi: votesAbi,
      functionName: "delegate",
      args: [delegatee]
    });
    setTarget(void 0);
    if (!hash) return;
    setIsChoosing(false);
    setChosen(null);
    await refreshReads();
    onDelegated?.({ delegate: delegatee, hash });
  };
  const getLabel = (delegatee, label) => delegatee && target === delegatee ? getActionLabel(action.step, label) : label;
  const isCurrent = (address) => !!address && !!delegate && isAddressEqual2(address, delegate);
  return /* @__PURE__ */ jsxs20(
    "section",
    {
      className: cn(
        "flex w-full max-w-sm flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ jsx22("h3", { className: "font-semibold leading-tight", children: title }),
        !account ? /* @__PURE__ */ jsx22("p", { className: "text-sm text-muted-foreground", children: "Connect your wallet to see your voting power." }) : !isReady ? reads.data || reads.isError ? /* @__PURE__ */ jsx22("p", { role: "alert", className: "text-sm text-red-600", children: "Couldn't read votes from this token on this chain." }) : /* @__PURE__ */ jsx22("p", { role: "status", className: "text-sm text-muted-foreground", children: "Loading your votes\u2026" }) : /* @__PURE__ */ jsxs20(Fragment5, { children: [
          /* @__PURE__ */ jsxs20("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxs20("p", { className: "break-words text-3xl font-semibold leading-none", children: [
              formatAmount(votes, decimals, 2),
              " ",
              /* @__PURE__ */ jsx22("span", { className: "text-base font-medium text-muted-foreground", children: "votes" })
            ] }),
            /* @__PURE__ */ jsxs20("p", { className: "text-sm text-muted-foreground", children: [
              "You hold ",
              formatAmount(balance, decimals, 2),
              " ",
              symbol
            ] })
          ] }),
          !isDelegated ? /* @__PURE__ */ jsx22("p", { className: "rounded-md border border-amber-500/40 bg-amber-500/5 px-3 py-2 text-sm", children: balance > 0n ? `Your ${symbol} doesn't count in votes yet. Delegate to yourself to vote, or to someone who votes for you. You keep your tokens either way.` : `Votes only count once they're delegated. You can set this up before you hold any ${symbol}.` }) : /* @__PURE__ */ jsxs20("div", { className: "flex flex-wrap items-center gap-2 text-sm", children: [
            /* @__PURE__ */ jsx22("span", { className: "text-muted-foreground", children: "Delegated to" }),
            isSelf ? /* @__PURE__ */ jsx22("span", { className: "font-medium", children: "yourself" }) : /* @__PURE__ */ jsx22(AddressBadge, { address: delegate, chainId, size: "sm" })
          ] }),
          /* @__PURE__ */ jsxs20("div", { className: "flex flex-col gap-2", children: [
            !isSelf && /* @__PURE__ */ jsx22(
              Button,
              {
                type: "button",
                onClick: () => handleDelegate(account),
                disabled: action.isBusy,
                children: getLabel(account, "Delegate to myself")
              }
            ),
            /* @__PURE__ */ jsx22(
              Button,
              {
                type: "button",
                variant: "outline",
                "aria-expanded": isChoosing,
                onClick: () => setIsChoosing(!isChoosing),
                disabled: action.isBusy,
                children: "Choose someone else"
              }
            )
          ] }),
          isChoosing && /* @__PURE__ */ jsxs20("div", { className: "flex flex-col gap-3 border-t pt-4", children: [
            !!delegates?.length && /* @__PURE__ */ jsx22("ul", { className: "flex flex-col gap-2 text-sm", children: delegates.map(({ address, name, description }) => /* @__PURE__ */ jsxs20("li", { className: "flex items-center gap-3", children: [
              /* @__PURE__ */ jsxs20("div", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ jsx22("p", { className: "truncate font-medium", title: address, children: name }),
                description && /* @__PURE__ */ jsx22("div", { className: "text-xs text-muted-foreground", children: description })
              ] }),
              /* @__PURE__ */ jsx22(
                Button,
                {
                  type: "button",
                  size: "sm",
                  variant: "secondary",
                  "aria-label": `Delegate to ${name}`,
                  disabled: action.isBusy || isCurrent(address),
                  onClick: () => handleDelegate(address),
                  children: isCurrent(address) ? "Current" : getLabel(address, "Delegate")
                }
              )
            ] }, address)) }),
            /* @__PURE__ */ jsx22(
              AddressInput,
              {
                label: "Address or ENS name",
                disallowZeroAddress: true,
                disabled: action.isBusy,
                onChange: setChosen
              }
            ),
            /* @__PURE__ */ jsx22(
              Button,
              {
                type: "button",
                disabled: !chosen || isCurrent(chosen) || action.isBusy,
                onClick: () => chosen && handleDelegate(chosen),
                children: isCurrent(chosen) ? "Already your delegate" : getLabel(chosen, "Delegate")
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxs20("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
          action.error && /* @__PURE__ */ jsx22("p", { className: "break-words text-red-600", children: action.error }),
          action.hash && !action.isBusy && !action.error && /* @__PURE__ */ jsx22("p", { children: "Delegation confirmed." })
        ] })
      ]
    }
  );
}

// src/components/MerkleClaim.tsx
import { useQuery } from "@tanstack/react-query";
import { useAccount as useAccount13, useChainId as useChainId12, useReadContracts as useReadContracts4 } from "wagmi";
import { erc20Abi as erc20Abi5, parseAbi as parseAbi8 } from "viem";
import { jsx as jsx23, jsxs as jsxs21 } from "react/jsx-runtime";
var distributorAbi = parseAbi8([
  "function token() view returns (address)",
  "function merkleRoot() view returns (bytes32)",
  "function isClaimed(uint256 index) view returns (bool)",
  "function endTime() view returns (uint256)",
  "function claim(uint256 index, address account, uint256 amount, bytes32[] merkleProof)"
]);
async function fetchClaim(baseUrl, account, shardLength) {
  const name = getMerkleShardName(account, shardLength);
  const response = await fetch(`${baseUrl.replace(/\/+$/, "")}/${name}.json`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const shard = await response.json();
  return shard[account.toLowerCase()] ?? null;
}
function MerkleClaim({
  distributor,
  claims,
  shardLength = 2,
  chainId: chainIdProp,
  title = "Claim your tokens",
  description,
  onClaimed,
  className
}) {
  const { address: account } = useAccount13();
  const currentChainId = useChainId12();
  const chainId = chainIdProp ?? currentChainId;
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();
  const claim = useQuery({
    queryKey: [
      "hone-merkle-claim",
      typeof claims === "string" ? claims : distributor,
      chainId,
      account
    ],
    queryFn: async () => typeof claims === "string" ? fetchClaim(claims, account, shardLength) : await claims(account) ?? null,
    enabled: !!account,
    staleTime: Infinity
  });
  const entry = claim.data;
  const contract = { chainId, address: distributor, abi: distributorAbi };
  const reads = useReadContracts4({
    contracts: [
      { ...contract, functionName: "token" },
      { ...contract, functionName: "merkleRoot" },
      { ...contract, functionName: "endTime" },
      {
        ...contract,
        functionName: "isClaimed",
        args: [BigInt(entry?.index ?? 0)]
      }
    ],
    query: { enabled: !!account }
  });
  const token = reads.data?.[0].result;
  const merkleRoot = reads.data?.[1].result;
  const endTime = reads.data?.[2].result;
  const isClaimed = !!entry && reads.data?.[3].result;
  const tokenReads = useReadContracts4({
    contracts: [
      { chainId, address: token, abi: erc20Abi5, functionName: "symbol" },
      { chainId, address: token, abi: erc20Abi5, functionName: "decimals" }
    ],
    query: { enabled: !!token }
  });
  const symbol = tokenReads.data?.[0].result ?? "tokens";
  const decimals = tokenReads.data?.[1].result;
  const isListValid = !entry || !merkleRoot || !account || verifyMerkleClaim(account, entry, merkleRoot);
  const isExpired = !!endTime && Date.now() / 1e3 > Number(endTime);
  const hasReadError = reads.isError || !!reads.data && (!token || !merkleRoot);
  const isLoading = !!account && !claim.isError && !hasReadError && (claim.isLoading || reads.isLoading || !!entry && (tokenReads.isLoading || isClaimed === void 0));
  const canClaim = !!entry && !isLoading && !hasReadError && isListValid && !isExpired && isClaimed === false;
  const handleClaim = async () => {
    if (!entry || !account) return;
    const amount = BigInt(entry.amount);
    const hash = await action.run({
      ...contract,
      functionName: "claim",
      args: [BigInt(entry.index), account, amount, entry.proof]
    });
    if (!hash) return;
    await refreshReads();
    onClaimed?.({ hash, amount });
  };
  let message;
  let isProblem = false;
  if (!account) {
    message = "Connect your wallet to see if you have something to claim.";
  } else if (claim.isError) {
    isProblem = true;
    message = "Couldn't load the list of claims.";
  } else if (hasReadError) {
    isProblem = true;
    message = "Couldn't read the claim contract on this chain.";
  } else if (isLoading) {
    message = "Checking your wallet\u2026";
  } else if (!entry) {
    message = "This wallet has nothing to claim. If you expected something, try another wallet.";
  } else if (!isListValid) {
    isProblem = true;
    message = "This claim doesn't match the contract, so it would fail. The published list may be out of date.";
  } else if (isClaimed) {
    message = "You've claimed this.";
  } else if (isExpired) {
    message = `Claiming ended on ${formatDateTime(Number(endTime))}.`;
  } else if (endTime) {
    message = `Claim before ${formatDateTime(Number(endTime))}.`;
  }
  return /* @__PURE__ */ jsxs21(
    "section",
    {
      className: cn(
        "flex w-full max-w-sm flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs21("div", { className: "space-y-1", children: [
          /* @__PURE__ */ jsx23("h3", { className: "font-semibold leading-tight", children: title }),
          description && /* @__PURE__ */ jsx23("div", { className: "text-sm text-muted-foreground", children: description })
        ] }),
        entry && !isLoading && !hasReadError && isListValid && /* @__PURE__ */ jsxs21("p", { className: "break-words text-3xl font-semibold leading-none", children: [
          decimals === void 0 ? entry.amount : formatAmount(BigInt(entry.amount), decimals),
          " ",
          /* @__PURE__ */ jsx23("span", { className: "text-base font-medium text-muted-foreground", children: symbol })
        ] }),
        /* @__PURE__ */ jsxs21("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
          message && /* @__PURE__ */ jsx23("p", { className: isProblem ? "text-red-600" : "text-muted-foreground", children: message }),
          action.error && /* @__PURE__ */ jsx23("p", { className: "break-words text-red-600", children: action.error })
        ] }),
        canClaim && /* @__PURE__ */ jsx23(Button, { type: "button", onClick: handleClaim, disabled: action.isBusy, children: getActionLabel(action.step, "Claim") })
      ]
    }
  );
}

// src/components/ProposalCard.tsx
import * as React19 from "react";
import { useQuery as useQuery2 } from "@tanstack/react-query";
import {
  useAccount as useAccount14,
  useChainId as useChainId13,
  useChains as useChains10,
  usePublicClient,
  useReadContracts as useReadContracts5
} from "wagmi";
import { erc20Abi as erc20Abi6, parseAbi as parseAbi9 } from "viem";
import { Fragment as Fragment6, jsx as jsx24, jsxs as jsxs22 } from "react/jsx-runtime";
var governorAbi = parseAbi9([
  "function state(uint256 proposalId) view returns (uint8)",
  "function proposalSnapshot(uint256 proposalId) view returns (uint256)",
  "function proposalDeadline(uint256 proposalId) view returns (uint256)",
  "function proposalVotes(uint256 proposalId) view returns (uint256 againstVotes, uint256 forVotes, uint256 abstainVotes)",
  "function quorum(uint256 timepoint) view returns (uint256)",
  "function hasVoted(uint256 proposalId, address account) view returns (bool)",
  "function getVotes(address account, uint256 timepoint) view returns (uint256)",
  "function token() view returns (address)",
  "function COUNTING_MODE() view returns (string)",
  "function CLOCK_MODE() view returns (string)",
  "function castVote(uint256 proposalId, uint8 support) returns (uint256)",
  "function castVoteWithReason(uint256 proposalId, uint8 support, string reason) returns (uint256)"
]);
var blockNumberAbi = parseAbi9([
  "function getBlockNumber() view returns (uint256)"
]);
var states = [
  "Pending",
  "Active",
  "Canceled",
  "Defeated",
  "Succeeded",
  "Queued",
  "Expired",
  "Executed"
];
var supportValues = { for: 1, against: 0, abstain: 2 };
var options = [
  { vote: "for", label: "For", color: "bg-[#257de0] dark:bg-[#338ced]" },
  { vote: "against", label: "Against", color: "bg-[#ec4647] dark:bg-[#eb6263]" },
  { vote: "abstain", label: "Abstain", color: "bg-[#9c9c9c] dark:bg-[#666666]" }
];
async function getTimes(client, governor, timepoints) {
  const clockMode = await client.readContract({
    address: governor,
    abi: governorAbi,
    functionName: "CLOCK_MODE"
  }).catch(() => "mode=blocknumber");
  if (clockMode.includes("mode=timestamp")) {
    return { times: timepoints.map(Number), isEstimate: false };
  }
  const latest = await client.getBlock();
  const multicall3 = client.chain?.contracts?.multicall3;
  const contractBlock = multicall3 ? await client.readContract({
    address: multicall3.address,
    abi: blockNumberAbi,
    functionName: "getBlockNumber"
  }) : latest.number;
  const difference = Number(latest.number - contractBlock);
  let secondsPerBlock = 12;
  if (Math.abs(difference) < 1e3 && latest.number > 0n) {
    const span = latest.number > 5000n ? 5000n : latest.number;
    const earlier = await client.getBlock({ blockNumber: latest.number - span });
    secondsPerBlock = Number(latest.timestamp - earlier.timestamp) / Number(span);
  }
  return {
    times: timepoints.map(
      (timepoint) => Math.round(
        Number(latest.timestamp) + Number(timepoint - contractBlock) * secondsPerBlock
      )
    ),
    isEstimate: true
  };
}
function ProposalCard({
  governor,
  proposalId,
  chainId: chainIdProp,
  title,
  description,
  onVoted,
  className
}) {
  const reasonId = React19.useId();
  const [reason, setReason] = React19.useState("");
  const [pendingVote, setPendingVote] = React19.useState();
  const [castVote, setCastVote] = React19.useState();
  const { address: account } = useAccount14();
  const currentChainId = useChainId13();
  const chains = useChains10();
  const chainId = chainIdProp ?? currentChainId;
  const chainName = chains.find(({ id }) => id === chainId)?.name;
  const client = usePublicClient({ chainId });
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();
  const contract = { chainId, address: governor, abi: governorAbi };
  const reads = useReadContracts5({
    contracts: [
      { ...contract, functionName: "state", args: [proposalId] },
      { ...contract, functionName: "proposalSnapshot", args: [proposalId] },
      { ...contract, functionName: "proposalDeadline", args: [proposalId] },
      { ...contract, functionName: "proposalVotes", args: [proposalId] },
      { ...contract, functionName: "token" },
      { ...contract, functionName: "COUNTING_MODE" }
    ],
    query: { refetchInterval: 3e4 }
  });
  const state = reads.data?.[0].result === void 0 ? void 0 : states[reads.data[0].result];
  const snapshot = reads.data?.[1].result;
  const deadline = reads.data?.[2].result;
  const votes = reads.data?.[3].result;
  const token = reads.data?.[4].result;
  const countingMode = new URLSearchParams(reads.data?.[5].result ?? "");
  const decimals = useReadContracts5({
    contracts: [
      { chainId, address: token, abi: erc20Abi6, functionName: "decimals" }
    ],
    query: { enabled: !!token }
  }).data?.[0].result ?? 18;
  const atSnapshot = useReadContracts5({
    contracts: [
      { ...contract, functionName: "quorum", args: [snapshot ?? 0n] },
      {
        ...contract,
        functionName: "getVotes",
        args: [account, snapshot ?? 0n]
      },
      { ...contract, functionName: "hasVoted", args: [proposalId, account] }
    ],
    query: { enabled: snapshot !== void 0 && !!state && state !== "Pending" }
  });
  const quorum = atSnapshot.data?.[0].result;
  const votingPower = account ? atSnapshot.data?.[1].result : void 0;
  const hasVoted = account ? atSnapshot.data?.[2].result : void 0;
  const timing = useQuery2({
    queryKey: [
      "hone-proposal-times",
      chainId,
      governor,
      snapshot?.toString(),
      deadline?.toString()
    ],
    queryFn: () => getTimes(client, governor, [snapshot, deadline]),
    enabled: !!client && snapshot !== void 0 && deadline !== void 0,
    refetchInterval: 6e4
  });
  const counts = votes && {
    against: votes[0],
    for: votes[1],
    abstain: votes[2]
  };
  const total = counts ? counts.for + counts.against + counts.abstain : 0n;
  const getShare = (count) => total ? Math.round(Number(count * 10000n / total) / 10) / 10 : 0;
  const quorumParts = (countingMode.get("quorum") ?? "for,abstain").split(",");
  const quorumVotes = counts ? options.filter(({ vote }) => quorumParts.includes(vote)).reduce((sum, { vote }) => sum + counts[vote], 0n) : 0n;
  const isQuorumReached = quorum !== void 0 && quorumVotes >= quorum;
  const quorumShare = quorum === void 0 ? 0 : quorum === 0n || isQuorumReached ? 100 : Number(quorumVotes * 1000n / quorum) / 10;
  const now = Date.now() / 1e3;
  const [startTime, endTime] = timing.data?.times ?? [];
  const about = timing.data?.isEstimate ? "about " : "";
  let when = "";
  if (state === "Pending" && startTime) {
    when = startTime > now ? `Voting starts in ${about}${formatDuration(startTime - now)}` : "Voting starts soon";
  } else if (state === "Active" && endTime) {
    when = endTime > now ? `Voting ends in ${about}${formatDuration(endTime - now)}` : "Voting ends soon";
  } else if (state && endTime && endTime < now) {
    when = about ? `Voting ended around ${formatDate(endTime)}` : `Voting ended ${formatDateTime(endTime)}`;
  }
  const canUseVotes = (countingMode.get("support") ?? "bravo") === "bravo";
  const canVote = state === "Active" && hasVoted === false && !!votingPower && canUseVotes;
  const handleVote = async (vote) => {
    setPendingVote(vote);
    const support = supportValues[vote];
    const trimmed = reason.trim();
    const hash = await action.run(
      trimmed ? {
        ...contract,
        functionName: "castVoteWithReason",
        args: [proposalId, support, trimmed]
      } : { ...contract, functionName: "castVote", args: [proposalId, support] }
    );
    setPendingVote(void 0);
    if (!hash) return;
    setCastVote(vote);
    setReason("");
    await refreshReads();
    onVoted?.({ vote, hash });
  };
  let note = "";
  if (state === "Active") {
    if (!account) note = "Connect your wallet to vote.";
    else if (hasVoted)
      note = castVote ? `You voted ${options.find(({ vote }) => vote === castVote)?.label}.` : "You've voted on this proposal.";
    else if (!canUseVotes)
      note = "This proposal uses a voting system that isn't supported here.";
    else if (votingPower === 0n)
      note = "You have no votes on this proposal. Only votes that were delegated before voting started count.";
  }
  return /* @__PURE__ */ jsxs22(
    "article",
    {
      className: cn(
        "flex w-full max-w-md flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs22("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxs22("div", { className: "flex items-start justify-between gap-3", children: [
            /* @__PURE__ */ jsx24("h3", { className: "min-w-0 break-words font-semibold leading-tight", children: title }),
            state && /* @__PURE__ */ jsx24("span", { className: "shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium", children: state })
          ] }),
          when && /* @__PURE__ */ jsx24("p", { className: "text-sm text-muted-foreground", children: when }),
          description && /* @__PURE__ */ jsx24("div", { className: "text-sm", children: description })
        ] }),
        !state || !counts ? reads.data || reads.isError ? /* @__PURE__ */ jsxs22("p", { role: "alert", className: "text-sm text-red-600", children: [
          "Couldn't find this proposal",
          chainName && ` on ${chainName}`,
          "."
        ] }) : /* @__PURE__ */ jsx24("p", { role: "status", className: "text-sm text-muted-foreground", children: "Loading votes\u2026" }) : /* @__PURE__ */ jsxs22(Fragment6, { children: [
          /* @__PURE__ */ jsxs22("div", { className: "flex flex-col gap-2", children: [
            /* @__PURE__ */ jsx24("div", { className: "flex h-2 gap-0.5", "aria-hidden": true, children: total === 0n ? /* @__PURE__ */ jsx24("div", { className: "flex-1 rounded-full bg-muted" }) : options.map(
              ({ vote, label, color }) => counts[vote] > 0n && /* @__PURE__ */ jsx24(
                "div",
                {
                  title: `${label}: ${getShare(counts[vote])}%`,
                  className: cn("min-w-1 rounded-full", color),
                  style: { flexGrow: getShare(counts[vote]), flexBasis: 0 }
                },
                vote
              )
            ) }),
            /* @__PURE__ */ jsx24("dl", { className: "flex flex-col gap-1 text-sm", children: options.map(({ vote, label, color }) => /* @__PURE__ */ jsxs22("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsx24(
                "span",
                {
                  className: cn("h-2 w-2 shrink-0 rounded-full", color),
                  "aria-hidden": true
                }
              ),
              /* @__PURE__ */ jsx24("dt", { children: label }),
              /* @__PURE__ */ jsxs22("dd", { className: "ml-auto tabular-nums", children: [
                /* @__PURE__ */ jsx24("span", { className: "text-muted-foreground", children: formatAmount(counts[vote], decimals, 0) }),
                /* @__PURE__ */ jsxs22("span", { className: "inline-block w-16 text-right font-medium", children: [
                  getShare(counts[vote]),
                  "%"
                ] })
              ] })
            ] }, vote)) })
          ] }),
          quorum !== void 0 && /* @__PURE__ */ jsxs22("div", { className: "flex flex-col gap-1.5 text-sm", children: [
            /* @__PURE__ */ jsxs22("div", { className: "flex justify-between gap-3", children: [
              /* @__PURE__ */ jsx24("span", { className: "text-muted-foreground", children: "Quorum" }),
              /* @__PURE__ */ jsx24("span", { className: "text-right tabular-nums", children: isQuorumReached ? "Reached" : `${formatAmount(quorumVotes, decimals, 0)} of ${formatAmount(quorum, decimals, 0)}` })
            ] }),
            /* @__PURE__ */ jsx24(
              "div",
              {
                role: "progressbar",
                "aria-label": "Quorum",
                "aria-valuemin": 0,
                "aria-valuemax": 100,
                "aria-valuenow": Math.floor(quorumShare),
                className: "h-1 overflow-hidden rounded-full bg-muted",
                children: /* @__PURE__ */ jsx24(
                  "div",
                  {
                    className: "h-full rounded-full bg-foreground",
                    style: { width: `${quorumShare}%` }
                  }
                )
              }
            )
          ] }),
          canVote && /* @__PURE__ */ jsxs22("div", { className: "flex flex-col gap-3 border-t pt-4", children: [
            /* @__PURE__ */ jsxs22("div", { className: "flex flex-col gap-2", children: [
              /* @__PURE__ */ jsx24("label", { htmlFor: reasonId, className: "text-sm font-medium", children: "Reason (optional, public)" }),
              /* @__PURE__ */ jsx24(
                Input,
                {
                  id: reasonId,
                  value: reason,
                  disabled: action.isBusy,
                  onChange: (event) => setReason(event.target.value)
                }
              )
            ] }),
            /* @__PURE__ */ jsx24("div", { className: "grid grid-cols-3 gap-2", children: options.map(({ vote, label }) => /* @__PURE__ */ jsx24(
              Button,
              {
                type: "button",
                size: "sm",
                variant: "outline",
                disabled: action.isBusy,
                onClick: () => handleVote(vote),
                children: pendingVote === vote ? "Voting\u2026" : label
              },
              vote
            )) }),
            /* @__PURE__ */ jsx24("p", { className: "text-sm text-muted-foreground", children: action.isBusy ? getActionLabel(action.step, "") : `You have ${formatAmount(votingPower, decimals, 2)} votes. You can't change your vote later.` })
          ] }),
          /* @__PURE__ */ jsxs22("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
            note && /* @__PURE__ */ jsx24("p", { className: "text-muted-foreground", children: note }),
            action.error && /* @__PURE__ */ jsx24("p", { className: "break-words text-red-600", children: action.error })
          ] })
        ] })
      ]
    }
  );
}

// src/components/RecipientCheck.tsx
import * as React20 from "react";
import { useQuery as useQuery3 } from "@tanstack/react-query";
import {
  AlertTriangle as AlertTriangle2,
  CheckCircle2 as CheckCircle22,
  Info,
  Loader2 as Loader26,
  OctagonAlert
} from "lucide-react";
import { useAccount as useAccount15, useChainId as useChainId14, useChains as useChains11, useConfig as useConfig5 } from "wagmi";
import { getBalance, getBytecode, getTransactionCount } from "wagmi/actions";
import {
  getAddress as getAddress4,
  isAddress as isAddress7,
  isAddressEqual as isAddressEqual3,
  zeroAddress as zeroAddress6
} from "viem";
import { jsx as jsx25, jsxs as jsxs23 } from "react/jsx-runtime";
var storageKey = "hone:recipients";
var maxRemembered = 200;
var burnAddress = "0x000000000000000000000000000000000000dEaD";
function getRememberedRecipients() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(saved) ? saved.filter((address) => isAddress7(address)) : [];
  } catch {
    return [];
  }
}
function rememberRecipient(address) {
  const others = getRememberedRecipients().filter(
    (saved) => !isAddressEqual3(saved, address)
  );
  try {
    localStorage.setItem(
      storageKey,
      JSON.stringify([getAddress4(address), ...others].slice(0, maxRemembered))
    );
  } catch {
  }
}
function findLookalike(address, known) {
  const target = address.slice(2).toLowerCase();
  if (known.some((other) => isAddressEqual3(other, address))) return void 0;
  return known.find((other) => {
    const candidate = other.slice(2).toLowerCase();
    return candidate.slice(0, 3) === target.slice(0, 3) && candidate.slice(-3) === target.slice(-3);
  });
}
var levels = ["danger", "warning", "info"];
var isDelegation = (code) => !!code?.startsWith("0xef0100");
function RecipientCheck({
  address,
  token,
  chainId: chainIdProp,
  knownAddresses,
  onResult,
  className
}) {
  const config = useConfig5();
  const { address: account } = useAccount15();
  const currentChainId = useChainId14();
  const chains = useChains11();
  const chainId = chainIdProp ?? currentChainId;
  const chainName = chains.find(({ id }) => id === chainId)?.name ?? "this chain";
  const isValid = !!address && isAddress7(address, { strict: false });
  const onChain = useQuery3({
    queryKey: [
      "hone-recipient-check",
      address?.toLowerCase(),
      chainId,
      chains.map(({ id }) => id)
    ],
    queryFn: async () => {
      const target = address;
      const [code, transactionCount, balance, ...others] = await Promise.all([
        getBytecode(config, { address: target, chainId }),
        getTransactionCount(config, { address: target, chainId }),
        getBalance(config, { address: target, chainId }),
        ...chains.filter(({ id }) => id !== chainId).map(async (chain) => {
          try {
            const otherCode = await getBytecode(config, {
              address: target,
              chainId: chain.id
            });
            const isContract = !!otherCode && !isDelegation(otherCode);
            return { name: chain.name, isContract };
          } catch {
            return { name: chain.name, isContract: void 0 };
          }
        })
      ]);
      return {
        isContract: !!code && !isDelegation(code),
        isUnused: !code && transactionCount === 0 && balance.value === 0n,
        contractOn: others.filter((o) => o.isContract).map((o) => o.name),
        uncheckedChains: others.filter((o) => o.isContract === void 0).map((o) => o.name)
      };
    },
    enabled: isValid,
    retry: 1,
    staleTime: 6e4
  });
  const known = React20.useMemo(
    () => [...knownAddresses ?? [], ...getRememberedRecipients()],
    // Read again for every new address: one may have been saved since.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [knownAddresses, address]
  );
  const issues = [];
  const add = (code, level2, message) => issues.push({ code, level: level2, message });
  const isKnown = isValid && known.some((other) => isAddressEqual3(other, address));
  if (address && !isValid) {
    add("invalid", "danger", "This is not a valid address.");
  } else if (isValid) {
    const lookalike = findLookalike(address, known);
    if (isAddressEqual3(address, zeroAddress6) || isAddressEqual3(address, burnAddress)) {
      add(
        "burn-address",
        "danger",
        "Nobody controls this address. Anything you send is lost."
      );
    }
    if (token && isAddressEqual3(address, token)) {
      add(
        "token-contract",
        "danger",
        "This is the token's own contract, not a person. Tokens you send there are usually lost."
      );
    }
    if (lookalike) {
      add(
        "lookalike",
        "danger",
        `This looks like ${shortenAddress2(lookalike)}, which you know, but it's a different address. Scammers create lookalikes so you copy the wrong one. Compare every character with ${getAddress4(lookalike)}.`
      );
    }
    if (account && isAddressEqual3(address, account)) {
      add("own-address", "info", "This is your own address.");
    }
    if (onChain.data) {
      const { isContract, isUnused, contractOn, uncheckedChains } = onChain.data;
      if (!isContract && contractOn.length) {
        add(
          "contract-on-other-chain",
          "warning",
          `This is a contract on ${contractOn.join(" and ")}, but it doesn't exist on ${chainName}. If it's a multisig or smart wallet, the owner may not be able to use what you send. Check with them first.`
        );
      } else if (isUnused && !isKnown) {
        add(
          "unused",
          "info",
          `This address has never been used on ${chainName}. Make sure it's right.`
        );
      }
      if (isContract && !(token && isAddressEqual3(address, token))) {
        add(
          "contract",
          "info",
          "This is a contract, such as a smart wallet or an app. Make sure it can receive what you send."
        );
      }
      if (uncheckedChains.length) {
        add(
          "unchecked",
          "info",
          `Couldn't check this address on ${uncheckedChains.join(" and ")}.`
        );
      }
    } else if (onChain.isError) {
      add("unchecked", "warning", `Couldn't check this address on ${chainName}.`);
    }
  }
  issues.sort((a, b) => levels.indexOf(a.level) - levels.indexOf(b.level));
  const isChecking = isValid && onChain.isLoading;
  const isDone = !!address && !isChecking;
  const level = issues[0]?.level ?? "ok";
  const onResultRef = React20.useRef(onResult);
  onResultRef.current = onResult;
  const resultRef = React20.useRef(void 0);
  resultRef.current = isDone ? { level, issues, isKnown } : void 0;
  const resultKey = isDone ? JSON.stringify([address, isKnown, issues]) : "";
  React20.useEffect(() => {
    onResultRef.current?.(resultRef.current);
  }, [resultKey]);
  if (!address) return null;
  return /* @__PURE__ */ jsxs23(
    "div",
    {
      role: level === "danger" ? "alert" : "status",
      "aria-live": "polite",
      className: cn("flex flex-col gap-2 text-sm", className),
      children: [
        issues.map(({ code, level: level2, message }) => {
          const Icon2 = level2 === "danger" ? OctagonAlert : level2 === "warning" ? AlertTriangle2 : Info;
          return /* @__PURE__ */ jsxs23(
            "div",
            {
              className: cn(
                "flex items-start gap-2 rounded-md border px-3 py-2",
                level2 === "danger" && "border-red-500/40 bg-red-500/5",
                level2 === "warning" && "border-amber-500/40 bg-amber-500/5"
              ),
              children: [
                /* @__PURE__ */ jsx25(
                  Icon2,
                  {
                    className: cn(
                      "mt-0.5 h-4 w-4 shrink-0",
                      level2 === "danger" ? "text-red-600" : level2 === "warning" ? "text-amber-600" : "text-muted-foreground"
                    ),
                    "aria-hidden": true
                  }
                ),
                /* @__PURE__ */ jsx25("p", { className: "min-w-0 [overflow-wrap:anywhere]", children: message })
              ]
            },
            code
          );
        }),
        isChecking && /* @__PURE__ */ jsxs23("p", { className: "flex items-center gap-2 text-muted-foreground", children: [
          /* @__PURE__ */ jsx25(Loader26, { className: "h-4 w-4 shrink-0 animate-spin", "aria-hidden": true }),
          "Checking this address\u2026"
        ] }),
        isDone && (isKnown || !issues.length) && /* @__PURE__ */ jsxs23("p", { className: "flex items-center gap-2 text-muted-foreground", children: [
          /* @__PURE__ */ jsx25(
            CheckCircle22,
            {
              className: "h-4 w-4 shrink-0 text-emerald-600",
              "aria-hidden": true
            }
          ),
          isKnown ? "You've used this address before." : "No problems found."
        ] })
      ]
    }
  );
}

// src/components/SignedContent.tsx
import * as React21 from "react";
import { useQuery as useQuery4 } from "@tanstack/react-query";
import { BadgeCheck, Loader2 as Loader27, TriangleAlert } from "lucide-react";
import { useAccount as useAccount16, useChainId as useChainId15, usePublicClient as usePublicClient2, useSignMessage as useSignMessage2 } from "wagmi";
import { Fragment as Fragment7, jsx as jsx26, jsxs as jsxs24 } from "react/jsx-runtime";
function SignedContent({
  content,
  title,
  signedAt,
  author,
  signature,
  chainId: chainIdProp,
  onStatusChange,
  children,
  className
}) {
  const currentChainId = useChainId15();
  const chainId = chainIdProp ?? currentChainId;
  const client = usePublicClient2({ chainId });
  const date = new Date(signedAt);
  const isDateValid = !Number.isNaN(date.getTime());
  const message = isDateValid ? formatSignedContentMessage({ content, title, signedAt: date }) : "";
  const check = useQuery4({
    queryKey: ["hone-signed-content", chainId, author, signature, message],
    queryFn: () => isSignedBy(client, { address: author, message, signature }),
    enabled: isDateValid,
    staleTime: Infinity,
    retry: 1
  });
  const status = !isDateValid ? "invalid" : check.data === true ? "verified" : check.data === false ? "invalid" : check.isError ? "error" : "verifying";
  const onStatusChangeRef = React21.useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;
  React21.useEffect(() => {
    onStatusChangeRef.current?.(status);
  }, [status]);
  return /* @__PURE__ */ jsxs24("article", { className: cn("flex w-full flex-col gap-4", className), children: [
    status === "invalid" && /* @__PURE__ */ jsxs24(
      "div",
      {
        role: "alert",
        className: "flex gap-2 rounded-md border border-red-600/40 bg-red-600/5 px-3 py-2 text-sm",
        children: [
          /* @__PURE__ */ jsx26(
            TriangleAlert,
            {
              className: "mt-0.5 h-4 w-4 shrink-0 text-red-600",
              "aria-hidden": true
            }
          ),
          /* @__PURE__ */ jsx26("p", { children: "This doesn't match the author's signature. It may have been edited, or written by someone else." })
        ]
      }
    ),
    title && /* @__PURE__ */ jsx26("h2", { className: "text-xl font-semibold leading-tight", children: title }),
    children ? children(content) : /* @__PURE__ */ jsx26("div", { className: "whitespace-pre-wrap break-words", children: content }),
    /* @__PURE__ */ jsx26(
      "footer",
      {
        className: "flex flex-wrap items-center gap-x-2 gap-y-1 border-t pt-3 text-sm text-muted-foreground",
        "aria-live": "polite",
        children: status === "verified" ? /* @__PURE__ */ jsxs24(Fragment7, { children: [
          /* @__PURE__ */ jsx26(BadgeCheck, { className: "h-4 w-4 text-emerald-600", "aria-hidden": true }),
          /* @__PURE__ */ jsx26("span", { children: "Signed by" }),
          /* @__PURE__ */ jsx26(AddressBadge, { address: author, chainId: chainIdProp, size: "sm" }),
          /* @__PURE__ */ jsxs24("span", { children: [
            "and unchanged since. Dated",
            " ",
            /* @__PURE__ */ jsx26("time", { dateTime: date.toISOString(), children: formatDate(date.getTime() / 1e3) }),
            "."
          ] })
        ] }) : status === "verifying" ? /* @__PURE__ */ jsxs24(Fragment7, { children: [
          /* @__PURE__ */ jsx26(Loader27, { className: "h-4 w-4 animate-spin", "aria-hidden": true }),
          /* @__PURE__ */ jsx26("span", { children: "Checking the signature\u2026" })
        ] }) : status === "error" ? /* @__PURE__ */ jsxs24(Fragment7, { children: [
          /* @__PURE__ */ jsx26("span", { children: "Couldn't check the signature." }),
          /* @__PURE__ */ jsx26(
            Button,
            {
              type: "button",
              size: "sm",
              variant: "outline",
              onClick: () => check.refetch(),
              children: "Try again"
            }
          )
        ] }) : /* @__PURE__ */ jsxs24(Fragment7, { children: [
          /* @__PURE__ */ jsx26("span", { children: "Not signed by" }),
          /* @__PURE__ */ jsx26(AddressBadge, { address: author, chainId: chainIdProp, size: "sm" })
        ] })
      }
    )
  ] });
}
function SignContentButton({
  content,
  title,
  onSigned,
  children = "Sign and publish",
  variant,
  size,
  disabled,
  className
}) {
  const { address } = useAccount16();
  const { signMessageAsync } = useSignMessage2();
  const [isBusy, setIsBusy] = React21.useState(false);
  const [error, setError] = React21.useState("");
  const handleClick = async () => {
    if (!address || isBusy) return;
    setError("");
    setIsBusy(true);
    try {
      const signedAt = (/* @__PURE__ */ new Date()).toISOString();
      const signature = await signMessageAsync({
        account: address,
        message: formatSignedContentMessage({ content, title, signedAt })
      });
      await onSigned({ author: address, signature, signedAt });
    } catch (error2) {
      setError(getWalletErrorMessage(error2));
    } finally {
      setIsBusy(false);
    }
  };
  return /* @__PURE__ */ jsxs24("div", { className: cn("inline-flex flex-col gap-1.5", className), children: [
    /* @__PURE__ */ jsx26(
      Button,
      {
        type: "button",
        variant,
        size,
        disabled: disabled || !address || !content.trim() || isBusy,
        onClick: handleClick,
        children: !address ? "Connect wallet to sign" : isBusy ? "Confirm in your wallet\u2026" : children
      }
    ),
    /* @__PURE__ */ jsx26("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: error && /* @__PURE__ */ jsx26("p", { className: "break-words text-red-600", children: error }) })
  ] });
}

// src/components/SubscribeButton.tsx
import * as React22 from "react";
import {
  useAccount as useAccount17,
  useChainId as useChainId16,
  useChains as useChains12,
  useReadContract as useReadContract3,
  useReadContracts as useReadContracts6
} from "wagmi";
import { erc20Abi as erc20Abi7, isAddressEqual as isAddressEqual5 } from "viem";

// src/subscriptions.ts
import {
  decodeAbiParameters,
  isAddressEqual as isAddressEqual4,
  numberToHex,
  parseAbi as parseAbi10,
  parseAbiParameters
} from "viem";
var permissionType = "erc20-token-periodic";
var delegationParameters = parseAbiParameters([
  "Delegation[] delegations",
  "struct Delegation { address delegate; address delegator; bytes32 authority; Caveat[] caveats; uint256 salt; bytes signature; }",
  "struct Caveat { address enforcer; bytes terms; bytes args; }"
]);
var delegationManagerAbi = parseAbi10([
  "struct Caveat { address enforcer; bytes terms; bytes args; }",
  "struct Delegation { address delegate; address delegator; bytes32 authority; Caveat[] caveats; uint256 salt; bytes signature; }",
  "function disableDelegation(Delegation delegation)",
  "function disabledDelegations(bytes32 delegationHash) view returns (bool)",
  "function getDelegationHash(Delegation delegation) pure returns (bytes32)"
]);
function getSubscriptionDelegation({
  context,
  subscriber
}) {
  try {
    const [delegations] = decodeAbiParameters(delegationParameters, context);
    return delegations.find(
      ({ delegator }) => isAddressEqual4(delegator, subscriber)
    );
  } catch {
    return void 0;
  }
}
function isMethodMissing(error) {
  const { code, message = "" } = error ?? {};
  return code === -32601 || code === 4200 || /method.*(not (found|supported|available)|does not exist)|unsupported method/i.test(
    message
  );
}
var RecurringPaymentsUnsupportedError = class extends Error {
  name = "RecurringPaymentsUnsupportedError";
};
async function requestSubscription(provider, terms) {
  const { justification, ...subscription } = terms;
  const supported = await provider.request({ method: "wallet_getSupportedExecutionPermissions", params: [] }).catch(() => void 0);
  const support = supported?.[permissionType];
  if (supported && (!support || support.chainIds?.every((id) => Number(id) !== subscription.chainId))) {
    throw new RecurringPaymentsUnsupportedError();
  }
  let responses;
  try {
    responses = await provider.request({
      method: "wallet_requestExecutionPermissions",
      params: [
        {
          chainId: numberToHex(subscription.chainId),
          from: subscription.subscriber,
          to: subscription.collector,
          permission: {
            type: permissionType,
            isAdjustmentAllowed: false,
            data: {
              tokenAddress: subscription.token,
              periodAmount: numberToHex(BigInt(subscription.amount)),
              periodDuration: subscription.periodSeconds,
              startTime: subscription.startTime,
              justification
            }
          },
          rules: [
            { type: "expiry", data: { timestamp: subscription.expiresAt } },
            // Wallets reject rules they don't know.
            ...support?.ruleTypes?.includes("payee") ? [{ type: "payee", data: { addresses: [subscription.recipient] } }] : []
          ]
        }
      ]
    });
  } catch (error) {
    if (isMethodMissing(error)) throw new RecurringPaymentsUnsupportedError();
    throw error;
  }
  const response = responses?.[0];
  const data = response?.permission?.data;
  const isAsRequested = !!data && response.permission.type === permissionType && Number(response.chainId) === subscription.chainId && String(data.tokenAddress).toLowerCase() === subscription.token.toLowerCase() && BigInt(data.periodAmount) === BigInt(subscription.amount) && Number(data.periodDuration) === subscription.periodSeconds;
  if (!isAsRequested) {
    throw new Error(
      "Your wallet approved something other than this subscription, so it was not started. You can remove the permission in your wallet."
    );
  }
  return {
    ...subscription,
    // The user may have picked another account in the wallet.
    subscriber: response.from ?? subscription.subscriber,
    startTime: Number(data.startTime ?? subscription.startTime),
    context: response.context,
    delegationManager: response.delegationManager
  };
}
function getNextChargeTime({
  startTime,
  periodSeconds,
  expiresAt
}, now = Date.now() / 1e3) {
  const periods = now < startTime ? 0 : Math.floor((now - startTime) / periodSeconds) + 1;
  const next = startTime + periods * periodSeconds;
  return next < expiresAt ? next : void 0;
}

// src/components/SubscribeButton.tsx
import { Fragment as Fragment8, jsx as jsx27, jsxs as jsxs25 } from "react/jsx-runtime";
var day = 86400;
var intervals = {
  day: { seconds: day, label: "per day" },
  week: { seconds: 7 * day, label: "per week" },
  // The contracts count seconds and don't know about calendar months.
  month: { seconds: 30 * day, label: "every 30 days" }
};
function SubscribeButton({
  token,
  amount,
  interval = "month",
  collector,
  recipient,
  chainId: chainIdProp,
  expiresAt,
  description,
  subscription: subscriptionProp,
  onSubscribe,
  onCancel,
  className
}) {
  const { address: account, connector } = useAccount17();
  const currentChainId = useChainId16();
  const chains = useChains12();
  const [granted, setGranted] = React22.useState(null);
  const [isUnsaved, setIsUnsaved] = React22.useState(false);
  const [busy, setBusy] = React22.useState();
  const [error, setError] = React22.useState("");
  const subscription = granted && granted.startTime >= (subscriptionProp?.startTime ?? 0) ? granted : subscriptionProp;
  const chainId = subscription?.chainId ?? chainIdProp ?? currentChainId;
  const paymentToken = subscription?.token ?? token;
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();
  const tokenReads = useReadContracts6({
    contracts: [
      { chainId, address: paymentToken, abi: erc20Abi7, functionName: "symbol" },
      {
        chainId,
        address: paymentToken,
        abi: erc20Abi7,
        functionName: "decimals"
      }
    ]
  });
  const symbol = tokenReads.data?.[0].result;
  const decimals = tokenReads.data?.[1].result;
  const delegation = React22.useMemo(
    () => subscription && getSubscriptionDelegation(subscription),
    [subscription]
  );
  const manager = {
    chainId,
    address: subscription?.delegationManager,
    abi: delegationManagerAbi
  };
  const delegationHash = useReadContract3({
    ...manager,
    functionName: "getDelegationHash",
    args: delegation ? [delegation] : void 0,
    query: { enabled: !!delegation }
  }).data;
  const isCanceled = useReadContract3({
    ...manager,
    functionName: "disabledDelegations",
    args: delegationHash ? [delegationHash] : void 0,
    query: { enabled: !!delegationHash }
  }).data === true;
  const now = Date.now() / 1e3;
  const isActive = !!subscription && !isCanceled && subscription.expiresAt > now;
  const nextCharge = subscription && getNextChargeTime(subscription, now);
  const isSubscriber = !!subscription && !!account && isAddressEqual5(subscription.subscriber, account);
  const getPrice = (value, periodSeconds) => {
    if (decimals === void 0 || !symbol) return "";
    const period = Object.values(intervals).find(
      ({ seconds }) => seconds === periodSeconds
    );
    return `${formatAmount(value, decimals)} ${symbol} ${period?.label ?? `every ${Math.round(periodSeconds / day)} days`}`;
  };
  const save = async (toSave) => {
    setBusy("saving");
    setError("");
    try {
      await onSubscribe(toSave);
      setIsUnsaved(false);
    } catch {
      setIsUnsaved(true);
    } finally {
      setBusy(void 0);
    }
  };
  const handleSubscribe = async () => {
    if (!account || !connector || busy) return;
    setBusy("signing");
    setError("");
    try {
      const startTime = Math.floor(Date.now() / 1e3);
      const result = await requestSubscription(
        await connector.getProvider(),
        {
          chainId,
          subscriber: account,
          collector,
          recipient,
          token,
          amount: amount.toString(),
          periodSeconds: intervals[interval].seconds,
          startTime,
          expiresAt: Math.floor(expiresAt ?? startTime + 365 * day),
          justification: description
        }
      );
      setGranted(result);
      await save(result);
    } catch (error2) {
      setError(
        error2 instanceof RecurringPaymentsUnsupportedError ? `Your wallet can't approve recurring payments on ${chains.find(({ id }) => id === chainId)?.name ?? "this network"}. MetaMask can on many networks.` : getWalletErrorMessage(error2)
      );
    } finally {
      setBusy(void 0);
    }
  };
  const handleCancel = async () => {
    if (!subscription || !delegation) return;
    const hash = await action.run({
      address: subscription.delegationManager,
      abi: delegationManagerAbi,
      functionName: "disableDelegation",
      args: [delegation]
    });
    if (!hash) return;
    setIsUnsaved(false);
    await refreshReads();
    onCancel?.({ subscription, hash });
  };
  const price = getPrice(amount, intervals[interval].seconds);
  return /* @__PURE__ */ jsxs25("div", { className: cn("flex w-full max-w-sm flex-col gap-2 text-sm", className), children: [
    isActive ? /* @__PURE__ */ jsxs25("div", { className: "flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground", children: [
      /* @__PURE__ */ jsxs25("div", { className: "space-y-1", children: [
        /* @__PURE__ */ jsx27("p", { className: "font-medium", children: isUnsaved ? "Approved, but not started yet" : `Subscribed: ${getPrice(BigInt(subscription.amount), subscription.periodSeconds)}` }),
        isUnsaved ? /* @__PURE__ */ jsx27("p", { className: "text-red-600", children: "Your approval couldn't be saved. Try again, or cancel it." }) : /* @__PURE__ */ jsx27("p", { className: "text-muted-foreground", children: nextCharge ? `Next charge from ${formatDate(nextCharge)}` : `No more charges. Ends ${formatDate(subscription.expiresAt)}` })
      ] }),
      isUnsaved && /* @__PURE__ */ jsx27(
        Button,
        {
          type: "button",
          onClick: () => save(subscription),
          disabled: !!busy || action.isBusy,
          children: busy === "saving" ? "Saving\u2026" : "Try again"
        }
      ),
      !delegation ? /* @__PURE__ */ jsx27("p", { className: "text-muted-foreground", children: "To cancel, remove this permission in your wallet." }) : isSubscriber ? /* @__PURE__ */ jsxs25(Fragment8, { children: [
        /* @__PURE__ */ jsx27(
          Button,
          {
            type: "button",
            variant: "outline",
            onClick: handleCancel,
            disabled: !!busy || action.isBusy,
            children: getActionLabel(action.step, "Cancel subscription")
          }
        ),
        /* @__PURE__ */ jsx27("p", { className: "text-xs text-muted-foreground", children: "Canceling is a transaction, so it costs a network fee." })
      ] }) : /* @__PURE__ */ jsx27("p", { className: "text-muted-foreground", children: "Connect the wallet you subscribed with to cancel." })
    ] }) : /* @__PURE__ */ jsxs25(Fragment8, { children: [
      /* @__PURE__ */ jsx27(
        Button,
        {
          type: "button",
          onClick: handleSubscribe,
          disabled: !account || !price || !!busy,
          children: !account ? "Connect wallet to subscribe" : busy === "signing" ? "Confirm in your wallet\u2026" : busy === "saving" ? "Saving\u2026" : price ? `Subscribe for ${price}` : "Subscribe"
        }
      ),
      /* @__PURE__ */ jsx27("p", { className: "text-muted-foreground", children: isCanceled ? "Your subscription is canceled. Nothing more can be collected." : "Approve once. No more than this can be collected, and you can cancel anytime." })
    ] }),
    /* @__PURE__ */ jsx27("div", { className: "empty:hidden", "aria-live": "polite", children: (error || action.error) && /* @__PURE__ */ jsx27("p", { className: "break-words text-red-600", children: error || action.error }) })
  ] });
}

// src/components/SupporterWall.tsx
import * as React23 from "react";
import { useQuery as useQuery5 } from "@tanstack/react-query";
import { useChains as useChains13 } from "wagmi";
import { jsx as jsx28, jsxs as jsxs26 } from "react/jsx-runtime";
var usdFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});
function formatTimeAgo(timestamp) {
  const seconds = Math.min(0, timestamp - Date.now() / 1e3);
  const format = new Intl.RelativeTimeFormat(void 0, { numeric: "auto" });
  for (const [unit, size] of [
    ["year", 31536e3],
    ["month", 2592e3],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60]
  ]) {
    if (-seconds >= size) return format.format(Math.ceil(seconds / size), unit);
  }
  return format.format(0, "minute");
}
function SupporterWall({
  tips: tipsProp,
  loadTips,
  refreshInterval = 6e4,
  tokenPrices,
  limit = 10,
  title = "Supporters",
  emptyMessage = "No tips yet. Be the first!",
  className
}) {
  const id = React23.useId();
  const chains = useChains13();
  const [view, setView] = React23.useState("recent");
  const loaded = useQuery5({
    queryKey: ["hone-supporter-wall", id],
    queryFn: () => loadTips(),
    enabled: !tipsProp && !!loadTips,
    refetchInterval: refreshInterval
  });
  const tips = tipsProp ?? loaded.data;
  const recent = [...tips ?? []].sort((a, b) => b.timestamp - a.timestamp).slice(0, limit);
  const top = rankSupporters(tips ?? [], tokenPrices ?? {}).slice(0, limit);
  const isTop = view === "top" && top.length > 0;
  return /* @__PURE__ */ jsxs26(
    "section",
    {
      className: cn(
        "flex w-full max-w-md flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs26("div", { className: "flex min-h-9 items-center justify-between gap-3", children: [
          /* @__PURE__ */ jsx28("h3", { className: "font-semibold leading-tight", children: title }),
          top.length > 0 && /* @__PURE__ */ jsx28("div", { className: "flex gap-1", children: ["recent", "top"].map((option) => /* @__PURE__ */ jsx28(
            Button,
            {
              type: "button",
              size: "sm",
              variant: option === "top" === isTop ? "secondary" : "ghost",
              "aria-pressed": option === "top" === isTop,
              onClick: () => setView(option),
              children: option === "recent" ? "Recent" : "Top"
            },
            option
          )) })
        ] }),
        !tips ? loaded.isError ? /* @__PURE__ */ jsxs26("div", { role: "alert", className: "flex items-center justify-between gap-3 text-sm", children: [
          /* @__PURE__ */ jsx28("p", { className: "text-red-600", children: "Couldn't load the tips." }),
          /* @__PURE__ */ jsx28(
            Button,
            {
              type: "button",
              size: "sm",
              variant: "outline",
              onClick: () => loaded.refetch(),
              children: "Try again"
            }
          )
        ] }) : /* @__PURE__ */ jsx28("p", { role: "status", className: "text-sm text-muted-foreground", children: "Loading tips\u2026" }) : !tips.length ? /* @__PURE__ */ jsx28("p", { className: "text-sm text-muted-foreground", children: emptyMessage }) : isTop ? /* @__PURE__ */ jsx28("ol", { className: "flex flex-col divide-y text-sm", children: top.map(({ address, totalUsd, tipCount }, index) => /* @__PURE__ */ jsxs26("li", { className: "flex items-center gap-3 py-2", children: [
          /* @__PURE__ */ jsx28("span", { className: "w-5 shrink-0 text-right tabular-nums text-muted-foreground", children: index + 1 }),
          /* @__PURE__ */ jsx28(Name, { address }),
          /* @__PURE__ */ jsxs26("span", { className: "ml-auto shrink-0 text-right", children: [
            /* @__PURE__ */ jsx28("span", { className: "block font-medium", children: usdFormat.format(totalUsd) }),
            /* @__PURE__ */ jsxs26("span", { className: "block text-xs text-muted-foreground", children: [
              tipCount,
              " ",
              tipCount === 1 ? "tip" : "tips"
            ] })
          ] })
        ] }, address)) }) : /* @__PURE__ */ jsx28("ul", { className: "flex flex-col divide-y text-sm", children: recent.map((tip) => {
          const explorer = chains.find(({ id: id2 }) => id2 === tip.chainId)?.blockExplorers?.default.url;
          const time = /* @__PURE__ */ jsx28(
            "time",
            {
              dateTime: new Date(tip.timestamp * 1e3).toISOString(),
              title: formatDateTime(tip.timestamp),
              children: formatTimeAgo(tip.timestamp)
            }
          );
          return /* @__PURE__ */ jsxs26(
            "li",
            {
              className: "flex items-center gap-3 py-2",
              children: [
                /* @__PURE__ */ jsx28(Name, { address: tip.from }),
                /* @__PURE__ */ jsxs26("span", { className: "ml-auto shrink-0 text-right", children: [
                  /* @__PURE__ */ jsxs26("span", { className: "block font-medium", children: [
                    formatAmount(BigInt(tip.amount), tip.decimals, 4),
                    " ",
                    tip.symbol
                  ] }),
                  /* @__PURE__ */ jsx28("span", { className: "block text-xs text-muted-foreground", children: explorer ? /* @__PURE__ */ jsx28(
                    "a",
                    {
                      href: `${explorer}/tx/${tip.hash}`,
                      target: "_blank",
                      rel: "noopener noreferrer",
                      className: "underline underline-offset-2",
                      children: time
                    }
                  ) : time })
                ] })
              ]
            },
            `${tip.chainId}:${tip.hash}:${tip.logIndex ?? ""}`
          );
        }) })
      ]
    }
  );
}
function Name({ address }) {
  return /* @__PURE__ */ jsx28(
    AddressBadge,
    {
      address,
      copyable: false,
      showExplorerLink: false,
      className: "min-w-0 border-0 bg-transparent px-0"
    }
  );
}

// src/components/TicketPass.tsx
import * as React24 from "react";
import {
  useAccount as useAccount18,
  useChainId as useChainId17,
  useReadContract as useReadContract4,
  useSignMessage as useSignMessage3
} from "wagmi";
import {
  erc721Abi as erc721Abi2,
  isAddressEqual as isAddressEqual6
} from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { Fragment as Fragment9, jsx as jsx29, jsxs as jsxs27 } from "react/jsx-runtime";
function TicketPass(props) {
  const { address } = useAccount18();
  const currentChainId = useChainId17();
  const chainId = props.chainId ?? currentChainId;
  return /* @__PURE__ */ jsx29(
    Pass,
    {
      ...props,
      chainId
    },
    [props.event, chainId, props.contract, props.tokenId, address].join()
  );
}
function Pass({
  event,
  contract,
  tokenId,
  chainId,
  expiresAt,
  rotateSeconds = 15,
  description,
  className
}) {
  const { address: account } = useAccount18();
  const { signMessageAsync } = useSignMessage3();
  const [session, setSession] = React24.useState();
  const [code, setCode] = React24.useState("");
  const [isBusy, setIsBusy] = React24.useState(false);
  const [error, setError] = React24.useState("");
  const owner = useReadContract4({
    chainId,
    address: contract,
    abi: erc721Abi2,
    functionName: "ownerOf",
    args: [tokenId],
    query: { enabled: !!account }
  });
  const isOwner = !!account && !!owner.data && isAddressEqual6(owner.data, account);
  React24.useEffect(() => {
    if (!session) return;
    let isCurrent = true;
    const update = async () => {
      if (Date.now() / 1e3 >= session.expiresAt) {
        setSession(void 0);
        setCode("");
        return;
      }
      const next = await createTicketCode({ tokenId, ...session });
      if (isCurrent) setCode(next);
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") void update();
    };
    void update();
    const timer = setInterval(update, rotateSeconds * 1e3);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      isCurrent = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [session, tokenId, rotateSeconds]);
  const handleShow = async () => {
    if (!account || isBusy) return;
    setError("");
    setIsBusy(true);
    try {
      const device = privateKeyToAccount(generatePrivateKey());
      const expiry = Math.floor(expiresAt ?? Date.now() / 1e3 + 12 * 3600);
      const ownerSignature = await signMessageAsync({
        account,
        message: formatTicketMessage({
          event,
          contract,
          chainId,
          tokenId,
          deviceKey: device.address,
          expiresAt: expiry
        })
      });
      setSession({ owner: account, expiresAt: expiry, ownerSignature, device });
    } catch (error2) {
      setError(getWalletErrorMessage(error2));
    } finally {
      setIsBusy(false);
    }
  };
  const hasExpired = !!expiresAt && Date.now() / 1e3 >= expiresAt;
  return /* @__PURE__ */ jsxs27(
    "section",
    {
      className: cn(
        "flex w-full max-w-xs flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs27("div", { className: "space-y-1", children: [
          /* @__PURE__ */ jsx29("h3", { className: "break-words font-semibold leading-tight", children: event }),
          description && /* @__PURE__ */ jsx29("div", { className: "text-sm text-muted-foreground", children: description }),
          /* @__PURE__ */ jsxs27("p", { className: "truncate text-sm text-muted-foreground", children: [
            "Ticket #",
            tokenId.toString()
          ] })
        ] }),
        !account ? /* @__PURE__ */ jsx29("p", { className: "text-sm text-muted-foreground", children: "Connect your wallet to show your ticket." }) : hasExpired ? /* @__PURE__ */ jsx29("p", { className: "text-sm text-muted-foreground", children: "This ticket has expired." }) : session && code ? /* @__PURE__ */ jsxs27(Fragment9, { children: [
          /* @__PURE__ */ jsx29(QRCode, { value: code, label: `Ticket code for ${event}` }),
          /* @__PURE__ */ jsx29("p", { className: "text-sm text-muted-foreground", children: "This code keeps changing, so a screenshot won't work for long. Keep this page open until you're inside." }),
          /* @__PURE__ */ jsxs27("p", { className: "text-xs text-muted-foreground", children: [
            "Works until ",
            formatDateTime(session.expiresAt)
          ] })
        ] }) : isOwner ? /* @__PURE__ */ jsx29(Button, { type: "button", onClick: handleShow, disabled: isBusy, children: isBusy ? "Confirm in your wallet\u2026" : "Show my ticket" }) : owner.data ? /* @__PURE__ */ jsx29("p", { className: "text-sm text-red-600", children: "This ticket isn't in your connected wallet." }) : owner.isError ? /* @__PURE__ */ jsxs27("div", { className: "flex flex-col items-start gap-2 text-sm", children: [
          /* @__PURE__ */ jsx29("p", { className: "text-red-600", children: "Couldn't find this ticket." }),
          /* @__PURE__ */ jsx29(
            Button,
            {
              type: "button",
              size: "sm",
              variant: "outline",
              onClick: () => owner.refetch(),
              children: "Try again"
            }
          )
        ] }) : /* @__PURE__ */ jsx29("p", { role: "status", className: "text-sm text-muted-foreground", children: "Finding your ticket\u2026" }),
        /* @__PURE__ */ jsx29("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: error && /* @__PURE__ */ jsx29("p", { className: "break-words text-red-600", children: error }) })
      ]
    }
  );
}
function QRCode({ value, label }) {
  const rows = React24.useMemo(() => {
    try {
      return qr_default(value, "raw", { ecc: "medium", border: 4 });
    } catch {
      return void 0;
    }
  }, [value]);
  if (!rows) {
    return /* @__PURE__ */ jsx29("p", { role: "alert", className: "text-sm text-red-600", children: "This wallet's signature is too long for a QR code. Move the ticket to another wallet to use it." });
  }
  const path = rows.flatMap(
    (row, y) => row.map((isDark, x) => isDark ? `M${x} ${y}h1v1h-1z` : "")
  ).join("");
  return /* @__PURE__ */ jsx29(
    "svg",
    {
      viewBox: `0 0 ${rows.length} ${rows.length}`,
      role: "img",
      "aria-label": label,
      shapeRendering: "crispEdges",
      className: "w-full rounded-md bg-white",
      children: /* @__PURE__ */ jsx29("path", { d: path, fill: "#000" })
    }
  );
}

// src/components/TicketScanner.tsx
import * as React25 from "react";
import { Check as Check4, TriangleAlert as TriangleAlert2, X } from "lucide-react";
import { useChainId as useChainId18, usePublicClient as usePublicClient3 } from "wagmi";
import { jsx as jsx30, jsxs as jsxs28 } from "react/jsx-runtime";
var rejectionMessages = {
  unreadable: "This isn't a ticket code.",
  outdated: "This code is out of date. It may be a screenshot, or the phone's clock may be wrong.",
  expired: "This ticket has expired.",
  "invalid-signature": "This ticket is for another event, or the code is fake.",
  "not-owner": "This ticket now belongs to someone else."
};
var storageKey2 = "hone:used-tickets";
function checkInLocally(ticket) {
  const stored = JSON.parse(localStorage.getItem(storageKey2) ?? "[]");
  const used = Array.isArray(stored) ? stored : [];
  if (used.includes(ticket.key)) return false;
  localStorage.setItem(storageKey2, JSON.stringify([...used, ticket.key]));
  return true;
}
function getCameraErrorMessage(error) {
  const name = error?.name;
  if (name === "NotAllowedError") {
    return "Allow camera access in your browser settings to scan tickets.";
  }
  if (name === "NotFoundError") return "No camera was found on this device.";
  return "Couldn't start the camera. It may be in use by another app.";
}
function TicketScanner({
  event,
  contract,
  chainId: chainIdProp,
  checkIn = checkInLocally,
  toleranceSeconds,
  onAdmitted,
  className
}) {
  const currentChainId = useChainId18();
  const chainId = chainIdProp ?? currentChainId;
  const client = usePublicClient3({ chainId });
  const videoRef = React25.useRef(null);
  const isPaused = React25.useRef(false);
  const [isCameraOn, setIsCameraOn] = React25.useState(false);
  const [cameraError, setCameraError] = React25.useState("");
  const [typedCode, setTypedCode] = React25.useState("");
  const [result, setResult] = React25.useState();
  const handleCode = async (code) => {
    if (isPaused.current) return;
    isPaused.current = true;
    setResult({ type: "checking" });
    try {
      const check = await verifyTicket(client, code, {
        event,
        contract,
        chainId,
        toleranceSeconds
      });
      if (!check.isValid) {
        setResult({ type: "denied", message: rejectionMessages[check.reason] });
        return;
      }
      if (await checkIn(check.ticket) !== true) {
        setResult({ type: "denied", message: "This ticket was already used." });
        return;
      }
      setResult({ type: "admitted", ticket: check.ticket });
      onAdmitted?.(check.ticket);
    } catch {
      setResult({
        type: "error",
        message: "Couldn't check this ticket. Check your connection and scan again."
      });
    }
  };
  const handleCodeRef = React25.useRef(handleCode);
  handleCodeRef.current = handleCode;
  const handleNext = () => {
    isPaused.current = false;
    setResult(void 0);
  };
  React25.useEffect(() => {
    const video = videoRef.current;
    if (!isCameraOn || !video) return;
    let isStopped = false;
    let stop = () => {
    };
    (async () => {
      const { QRCanvas, frameLoop, rearCamera } = await import("./dom-INHVVXCU.mjs");
      if (isStopped) return;
      const camera = await rearCamera(video);
      if (isStopped) return camera.stop();
      const canvas = new QRCanvas();
      let isReading = false;
      const cancel = frameLoop(async () => {
        if (isReading || isPaused.current) return;
        isReading = true;
        try {
          const decoded = await camera.readFrame(canvas);
          if (!isStopped && typeof decoded === "string") {
            void handleCodeRef.current(decoded);
          }
        } catch {
        } finally {
          isReading = false;
        }
      });
      stop = () => {
        cancel();
        camera.stop();
      };
    })().catch((error) => {
      if (isStopped) return;
      setCameraError(getCameraErrorMessage(error));
      setIsCameraOn(false);
    });
    return () => {
      isStopped = true;
      stop();
    };
  }, [isCameraOn]);
  const isDone = !!result && result.type !== "checking";
  return /* @__PURE__ */ jsxs28(
    "section",
    {
      className: cn(
        "flex w-full max-w-sm flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs28("div", { className: "flex items-center justify-between gap-3", children: [
          /* @__PURE__ */ jsx30("h3", { className: "min-w-0 break-words font-semibold leading-tight", children: event }),
          /* @__PURE__ */ jsx30(
            Button,
            {
              type: "button",
              size: "sm",
              variant: isCameraOn ? "outline" : "default",
              onClick: () => {
                setCameraError("");
                setIsCameraOn(!isCameraOn);
              },
              children: isCameraOn ? "Stop camera" : "Start camera"
            }
          )
        ] }),
        /* @__PURE__ */ jsx30(
          "video",
          {
            ref: videoRef,
            muted: true,
            playsInline: true,
            "aria-label": "Camera",
            className: cn(
              "aspect-square w-full rounded-md bg-black object-cover",
              !isCameraOn && "hidden"
            )
          }
        ),
        cameraError && /* @__PURE__ */ jsx30("p", { role: "alert", className: "text-sm text-red-600", children: cameraError }),
        /* @__PURE__ */ jsxs28("div", { "aria-live": "assertive", className: "empty:hidden", children: [
          result?.type === "checking" && /* @__PURE__ */ jsx30("p", { className: "text-sm text-muted-foreground", children: "Checking\u2026" }),
          result?.type === "admitted" && /* @__PURE__ */ jsxs28(
            ResultCard,
            {
              icon: Check4,
              title: "Admit",
              className: "bg-emerald-700 text-white",
              children: [
                "Ticket #",
                result.ticket.tokenId.toString(),
                " \xB7",
                " ",
                shortenAddress2(result.ticket.owner)
              ]
            }
          ),
          result?.type === "denied" && /* @__PURE__ */ jsx30(
            ResultCard,
            {
              icon: X,
              title: "Don't admit",
              className: "bg-red-700 text-white",
              children: result.message
            }
          ),
          result?.type === "error" && /* @__PURE__ */ jsx30(
            ResultCard,
            {
              icon: TriangleAlert2,
              title: "Not checked",
              className: "border border-amber-500/60 bg-amber-500/10",
              children: result.message
            }
          )
        ] }),
        isDone ? /* @__PURE__ */ jsx30(Button, { type: "button", autoFocus: true, onClick: handleNext, children: "Scan next" }) : /* @__PURE__ */ jsxs28(
          "form",
          {
            className: "flex gap-2",
            onSubmit: (submitEvent) => {
              submitEvent.preventDefault();
              if (!typedCode.trim()) return;
              setTypedCode("");
              void handleCode(typedCode);
            },
            children: [
              /* @__PURE__ */ jsx30(
                Input,
                {
                  "aria-label": "Ticket code",
                  placeholder: "Or enter a code",
                  autoComplete: "off",
                  spellCheck: false,
                  value: typedCode,
                  disabled: !!result,
                  onChange: (changeEvent) => setTypedCode(changeEvent.target.value)
                }
              ),
              /* @__PURE__ */ jsx30(Button, { type: "submit", variant: "outline", disabled: !!result, children: "Check" })
            ]
          }
        )
      ]
    }
  );
}
function ResultCard({
  icon: Icon2,
  title,
  className,
  children
}) {
  return /* @__PURE__ */ jsxs28("div", { className: cn("flex items-center gap-3 rounded-md p-4", className), children: [
    /* @__PURE__ */ jsx30(Icon2, { className: "h-8 w-8 shrink-0", "aria-hidden": true }),
    /* @__PURE__ */ jsxs28("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx30("p", { className: "text-lg font-semibold leading-tight", children: title }),
      /* @__PURE__ */ jsx30("p", { className: "break-words text-sm", children })
    ] })
  ] });
}

// src/components/TxPreview.tsx
import * as React26 from "react";
import { useQuery as useQuery6 } from "@tanstack/react-query";
import {
  AlertTriangle as AlertTriangle3,
  ArrowDownLeft,
  ArrowUpRight,
  Loader2 as Loader28,
  ShieldAlert,
  ShieldCheck as ShieldCheck2,
  XCircle as XCircle2
} from "lucide-react";
import { useAccount as useAccount19, useChainId as useChainId19, useChains as useChains14, usePublicClient as usePublicClient4 } from "wagmi";
import {
  decodeErrorResult,
  erc20Abi as erc20Abi8,
  isAddressEqual as isAddressEqual7,
  maxUint256 as maxUint2562,
  parseAbi as parseAbi11,
  parseEventLogs,
  zeroAddress as zeroAddress7
} from "viem";
import { jsx as jsx31, jsxs as jsxs29 } from "react/jsx-runtime";
var erc20Events = parseAbi11([
  "event Approval(address indexed owner, address indexed spender, uint256 value)"
]);
var erc721Events = parseAbi11([
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "event Approval(address indexed owner, address indexed spender, uint256 indexed tokenId)",
  "event ApprovalForAll(address indexed owner, address indexed operator, bool approved)"
]);
var erc1155Events = parseAbi11([
  "event TransferSingle(address indexed operator, address indexed from, address indexed to, uint256 id, uint256 value)",
  "event TransferBatch(address indexed operator, address indexed from, address indexed to, uint256[] ids, uint256[] values)"
]);
var unlimitedThreshold2 = maxUint2562 / 2n;
var ethAddress = "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee";
function getFailureReason({ data, error }, abi) {
  if (data && data !== "0x") {
    try {
      const { errorName, args } = decodeErrorResult({ abi: abi ?? [], data });
      if (errorName === "Error") return String(args?.[0]);
      if (errorName !== "Panic") return errorName;
    } catch {
    }
  }
  const message = error?.details;
  return message || "The contract rejected it without giving a reason.";
}
function readLogs(logs, account) {
  const isAccount = (address) => isAddressEqual7(address, account);
  const nfts = [];
  const approvals = [];
  for (const { address, args } of parseEventLogs({
    abi: erc721Events,
    eventName: "Transfer",
    logs
  })) {
    const amount = (isAccount(args.to) ? 1n : 0n) - (isAccount(args.from) ? 1n : 0n);
    nfts.push({ token: address, tokenId: args.tokenId, amount });
  }
  for (const { address, args } of parseEventLogs({
    abi: erc1155Events,
    logs
  })) {
    const direction = (isAccount(args.to) ? 1n : 0n) - (isAccount(args.from) ? 1n : 0n);
    const entries = "ids" in args ? args.ids.map((id, index) => [id, args.values[index]]) : [[args.id, args.value]];
    for (const [tokenId, value] of entries) {
      nfts.push({ token: address, tokenId, amount: direction * value });
    }
  }
  for (const { address, args } of parseEventLogs({ abi: erc20Events, logs })) {
    if (!isAccount(args.owner)) continue;
    approvals.push({
      type: "erc20",
      token: address,
      spender: args.spender,
      amount: args.value,
      isUnlimited: args.value >= unlimitedThreshold2,
      isRevoked: args.value === 0n
    });
  }
  for (const log of parseEventLogs({ abi: erc721Events, logs })) {
    if (log.eventName === "Transfer" || !isAccount(log.args.owner)) continue;
    if (log.eventName === "Approval") {
      approvals.push({
        type: "nft",
        token: log.address,
        spender: log.args.spender,
        tokenId: log.args.tokenId,
        isUnlimited: false,
        isRevoked: log.args.spender === zeroAddress7
      });
    } else {
      approvals.push({
        type: "collection",
        token: log.address,
        spender: log.args.operator,
        isUnlimited: log.args.approved,
        isRevoked: !log.args.approved
      });
    }
  }
  const netNfts = /* @__PURE__ */ new Map();
  for (const nft of nfts) {
    const key = `${nft.token}:${nft.tokenId}`;
    const amount = (netNfts.get(key)?.amount ?? 0n) + nft.amount;
    netNfts.set(key, { ...nft, amount });
  }
  const finalApprovals = /* @__PURE__ */ new Map();
  for (const approval of approvals) {
    const { type, token, tokenId, spender } = approval;
    finalApprovals.set(
      type === "nft" ? `${token}:${tokenId}` : `${token}:${type}:${spender}`,
      approval
    );
  }
  return {
    nfts: [...netNfts.values()].filter(({ amount }) => amount !== 0n),
    // Every NFT contract seen, including ones with no net change.
    nftContracts: new Set(nfts.map(({ token }) => token.toLowerCase())),
    approvals: [...finalApprovals.values()]
  };
}
async function simulate(client, account, calls, native, abi) {
  if (!client.simulateCalls) {
    throw new Error("Transaction previews need viem 2.23 or later.");
  }
  let simulation;
  try {
    simulation = await client.simulateCalls({
      account,
      calls,
      traceAssetChanges: true
    });
  } catch (error) {
    if (/insufficient (funds|balance)/i.test(String(error))) {
      return {
        willSucceed: false,
        error: `Not enough ${native.symbol} to send this.`,
        changes: [],
        approvals: []
      };
    }
    throw error;
  }
  const results = simulation.results;
  const failure = results.find(({ status }) => status === "failure");
  if (failure) {
    return {
      willSucceed: false,
      error: getFailureReason(failure, abi),
      changes: [],
      approvals: []
    };
  }
  const { nfts, nftContracts, approvals } = readLogs(
    results.flatMap(({ logs }) => logs ?? []),
    account
  );
  const tokens = new Map(
    simulation.assetChanges.map(({ token }) => [
      token.address.toLowerCase(),
      token
    ])
  );
  const getToken = async (address) => {
    const known = tokens.get(address.toLowerCase());
    if (known) return known;
    const [symbol, decimals] = await Promise.all([
      client.readContract({ address, abi: erc20Abi8, functionName: "symbol" }).catch(() => void 0),
      client.readContract({ address, abi: erc20Abi8, functionName: "decimals" }).catch(() => void 0)
    ]);
    return { address, symbol, decimals };
  };
  const changes = [];
  for (const { token, value } of simulation.assetChanges) {
    if (value.diff === 0n) continue;
    if (token.address.toLowerCase() === ethAddress) {
      changes.push({ type: "native", ...native, amount: value.diff });
    } else if (!nftContracts.has(token.address.toLowerCase())) {
      changes.push({
        type: "erc20",
        token: token.address,
        symbol: token.symbol ?? shortenAddress2(token.address),
        decimals: token.decimals ?? 0,
        amount: value.diff
      });
    }
  }
  for (const { token, tokenId, amount } of nfts) {
    const { symbol } = await getToken(token);
    changes.push({
      type: "nft",
      token,
      symbol: symbol || shortenAddress2(token),
      decimals: 0,
      amount,
      tokenId
    });
  }
  return {
    willSucceed: true,
    changes: changes.sort((a, b) => Number(a.amount > 0n) - Number(b.amount > 0n)),
    approvals: await Promise.all(
      approvals.map(async (approval) => {
        const { symbol, decimals } = await getToken(approval.token);
        return {
          ...approval,
          symbol: symbol || shortenAddress2(approval.token),
          ...approval.type === "erc20" && { decimals: decimals ?? 0 }
        };
      })
    )
  };
}
function describeApproval(approval) {
  const { type, symbol, amount, decimals, tokenId, isUnlimited, isRevoked } = approval;
  const spender = shortenAddress2(approval.spender);
  if (isRevoked) {
    return type === "nft" ? `Removes the approval on ${symbol} #${tokenId}` : `Stops ${spender} from using your ${symbol}`;
  }
  if (type === "collection") return `Lets ${spender} move all your ${symbol} NFTs`;
  if (type === "nft") return `Lets ${spender} move ${symbol} #${tokenId}`;
  return isUnlimited ? `Lets ${spender} spend all your ${symbol}, with no limit` : `Lets ${spender} spend up to ${formatAmount(amount, decimals)} ${symbol}`;
}
function TxPreview({
  to,
  data,
  value,
  calls: callsProp,
  chainId: chainIdProp,
  account: accountProp,
  abi,
  enabled = true,
  refreshInterval = 3e4,
  onResult,
  label = "What this transaction does",
  className
}) {
  const { address: connectedAccount } = useAccount19();
  const currentChainId = useChainId19();
  const chains = useChains14();
  const chainId = chainIdProp ?? currentChainId;
  const account = accountProp ?? connectedAccount;
  const client = usePublicClient4({ chainId });
  const native = chains.find(({ id }) => id === chainId)?.nativeCurrency ?? {
    symbol: "ETH",
    decimals: 18
  };
  const calls = callsProp ?? (to ? [{ to, data, value }] : []);
  const hasRequest = enabled && calls.length > 0;
  const preview = useQuery6({
    queryKey: [
      "hone-tx-preview",
      chainId,
      account,
      // Query keys can't hold a bigint.
      calls.map((call) => [call.to, call.data, call.value?.toString()])
    ],
    queryFn: () => simulate(
      client,
      account,
      calls,
      { symbol: native.symbol, decimals: native.decimals },
      abi
    ),
    enabled: hasRequest && !!account && !!client,
    refetchInterval: refreshInterval,
    retry: false
  });
  const result = hasRequest && !preview.isError ? preview.data : void 0;
  const onResultRef = React26.useRef(onResult);
  onResultRef.current = onResult;
  React26.useEffect(() => {
    onResultRef.current?.(result);
  }, [result]);
  if (!hasRequest) return null;
  const isUnchanged = result?.willSucceed && !result.changes.length && !result.approvals.length;
  return /* @__PURE__ */ jsxs29(
    "div",
    {
      role: result && !result.willSucceed ? "alert" : "status",
      "aria-live": "polite",
      className: cn(
        "flex flex-col gap-2 rounded-lg border bg-card px-3.5 py-3 text-sm text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ jsx31("p", { className: "text-muted-foreground", children: label }),
        !account && /* @__PURE__ */ jsx31("p", { className: "text-muted-foreground", children: "Connect your wallet to see a preview." }),
        account && preview.isLoading && /* @__PURE__ */ jsxs29("p", { className: "flex items-center gap-2 text-muted-foreground", children: [
          /* @__PURE__ */ jsx31(Loader28, { className: "h-4 w-4 shrink-0 animate-spin", "aria-hidden": true }),
          "Simulating\u2026"
        ] }),
        preview.isError && /* @__PURE__ */ jsxs29("div", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ jsx31(
            AlertTriangle3,
            {
              className: "mt-0.5 h-4 w-4 shrink-0 text-amber-600",
              "aria-hidden": true
            }
          ),
          /* @__PURE__ */ jsxs29("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsx31("p", { children: "Couldn't preview this transaction. Check the details in your wallet before you confirm." }),
            /* @__PURE__ */ jsx31("p", { className: "break-words text-xs text-muted-foreground", children: getWalletErrorMessage(preview.error) })
          ] })
        ] }),
        result && !result.willSucceed && /* @__PURE__ */ jsxs29("div", { className: "flex items-start gap-2", children: [
          /* @__PURE__ */ jsx31(XCircle2, { className: "mt-0.5 h-4 w-4 shrink-0 text-red-600", "aria-hidden": true }),
          /* @__PURE__ */ jsxs29("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsx31("p", { className: "font-medium", children: "This transaction would fail" }),
            /* @__PURE__ */ jsx31("p", { className: "break-words text-red-600", children: result.error })
          ] })
        ] }),
        result && result.changes.length > 0 && /* @__PURE__ */ jsx31("ul", { className: "flex flex-col gap-1.5", children: result.changes.map((change) => {
          const isIncoming = change.amount > 0n;
          const amount = isIncoming ? change.amount : -change.amount;
          const Icon2 = isIncoming ? ArrowDownLeft : ArrowUpRight;
          return /* @__PURE__ */ jsxs29(
            "li",
            {
              className: "flex items-center justify-between gap-3",
              children: [
                /* @__PURE__ */ jsxs29("span", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsx31(
                    Icon2,
                    {
                      className: cn(
                        "h-4 w-4 shrink-0",
                        isIncoming ? "text-emerald-600" : "text-red-600"
                      ),
                      "aria-hidden": true
                    }
                  ),
                  isIncoming ? "You get" : "You send"
                ] }),
                /* @__PURE__ */ jsxs29("span", { className: "min-w-0 break-words text-right font-medium", children: [
                  isIncoming ? "+" : "\u2212",
                  formatAmount(amount, change.decimals),
                  " ",
                  change.symbol,
                  change.tokenId !== void 0 && ` #${change.tokenId}`
                ] })
              ]
            },
            `${change.token ?? "native"}:${change.tokenId ?? ""}`
          );
        }) }),
        result && result.approvals.length > 0 && /* @__PURE__ */ jsx31("ul", { className: "flex flex-col gap-1.5", children: result.approvals.map((approval) => {
          const Icon2 = approval.isRevoked ? ShieldCheck2 : ShieldAlert;
          return /* @__PURE__ */ jsxs29(
            "li",
            {
              className: "flex items-start gap-2",
              children: [
                /* @__PURE__ */ jsx31(
                  Icon2,
                  {
                    className: cn(
                      "mt-0.5 h-4 w-4 shrink-0",
                      approval.isRevoked ? "text-emerald-600" : approval.isUnlimited ? "text-red-600" : "text-amber-600"
                    ),
                    "aria-hidden": true
                  }
                ),
                /* @__PURE__ */ jsx31("span", { className: "min-w-0 break-words", title: approval.spender, children: describeApproval(approval) })
              ]
            },
            `${approval.token}:${approval.type}:${approval.spender}:${approval.tokenId ?? ""}`
          );
        }) }),
        isUnchanged && /* @__PURE__ */ jsx31("p", { children: "Your balances and approvals stay the same." }),
        result?.willSucceed && /* @__PURE__ */ jsx31("p", { className: "text-xs text-muted-foreground", children: "Simulated on the latest block, without the network fee. The outcome can change before it's confirmed." })
      ]
    }
  );
}

// src/components/VaultCard.tsx
import * as React27 from "react";
import {
  useAccount as useAccount20,
  useChainId as useChainId20,
  useChains as useChains15,
  useReadContracts as useReadContracts7,
  useSimulateContract
} from "wagmi";
import { erc20Abi as erc20Abi9, erc4626Abi, formatUnits as formatUnits9 } from "viem";
import { Fragment as Fragment10, jsx as jsx32, jsxs as jsxs30 } from "react/jsx-runtime";
function VaultCard({
  vault,
  chainId: chainIdProp,
  title,
  description,
  onSuccess,
  className
}) {
  const inputId = React27.useId();
  const [mode, setMode] = React27.useState("deposit");
  const [amount, setAmount] = React27.useState("");
  const [isWithdrawingAll, setIsWithdrawingAll] = React27.useState(false);
  const [deposit, setDeposit] = React27.useState();
  const { address: account } = useAccount20();
  const currentChainId = useChainId20();
  const chains = useChains15();
  const chainId = chainIdProp ?? currentChainId;
  const chain = chains.find(({ id }) => id === chainId);
  const refreshReads = useRefreshReads();
  const withdrawal = useContractAction(chainId);
  const contract = { chainId, address: vault, abi: erc4626Abi };
  const details = useReadContracts7({
    contracts: [
      { ...contract, functionName: "asset" },
      { ...contract, functionName: "name" },
      { ...contract, functionName: "symbol" },
      { ...contract, functionName: "decimals" },
      { ...contract, functionName: "totalAssets" }
    ],
    allowFailure: false
  });
  const [asset, name, shareSymbol, shareDecimals, totalAssets] = details.data ?? [];
  const assetContract = { chainId, address: asset, abi: erc20Abi9 };
  const assetDetails = useReadContracts7({
    contracts: [
      { ...assetContract, functionName: "name" },
      { ...assetContract, functionName: "symbol" },
      { ...assetContract, functionName: "decimals" },
      // Shares and assets often have different decimals, so the price is only
      // right when it's asked for one whole share.
      {
        ...contract,
        functionName: "convertToAssets",
        args: [10n ** BigInt(shareDecimals ?? 0)]
      }
    ],
    allowFailure: false,
    query: { enabled: !!details.data }
  });
  const [assetName, assetSymbol = "", assetDecimals = 0, sharePrice] = assetDetails.data ?? [];
  const position = useReadContracts7({
    contracts: [
      { ...contract, functionName: "balanceOf", args: [account] },
      { ...contract, functionName: "maxDeposit", args: [account] },
      { ...contract, functionName: "maxWithdraw", args: [account] }
    ],
    query: { enabled: !!account }
  });
  const shares = position.data?.[0].result;
  const maxDeposit = position.data?.[1].result;
  const maxWithdraw = position.data?.[2].result;
  const positionValue = useReadContracts7({
    contracts: [
      { ...contract, functionName: "convertToAssets", args: [shares ?? 0n] }
    ],
    query: { enabled: !!shares }
  }).data?.[0].result;
  const depositedAssets = shares === 0n ? 0n : positionValue;
  const value = asset && parseAmount(amount, assetDecimals);
  const preview = useReadContracts7({
    contracts: [
      { ...contract, functionName: "previewDeposit", args: [value ?? 0n] }
    ],
    query: { enabled: mode === "deposit" && !!value }
  }).data?.[0].result;
  const request = isWithdrawingAll ? {
    ...contract,
    functionName: "redeem",
    args: [shares ?? 0n, account, account]
  } : {
    ...contract,
    functionName: "withdraw",
    args: [value ?? 0n, account, account]
  };
  const canSimulate = mode === "withdraw" && !!account && !!shares && !!value;
  const simulation = useSimulateContract({
    ...request,
    account,
    query: { enabled: canSimulate, retry: false }
  });
  const format = (assets) => assets === void 0 ? "\u2026" : `${formatAmount(assets, assetDecimals)} ${assetSymbol}`;
  const switchMode = (next) => {
    setMode(next);
    setAmount("");
    setIsWithdrawingAll(false);
  };
  const handleWithdraw = async () => {
    const hash = await withdrawal.run(request);
    if (!hash) return;
    setAmount("");
    setIsWithdrawingAll(false);
    await refreshReads();
    onSuccess?.({ type: "withdraw", hash });
  };
  const error = details.error ?? assetDetails.error;
  const isReady = !!details.data && !!assetDetails.data;
  const isOverDepositLimit = !!value && maxDeposit !== void 0 && maxDeposit > 0n && value > maxDeposit;
  return /* @__PURE__ */ jsxs30(
    "section",
    {
      className: cn(
        "flex w-full max-w-sm flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs30("div", { className: "space-y-1", children: [
          /* @__PURE__ */ jsx32("h3", { className: "font-semibold leading-tight", children: title ?? name ?? "Vault" }),
          description && /* @__PURE__ */ jsx32("div", { className: "text-sm text-muted-foreground", children: description })
        ] }),
        !chain ? /* @__PURE__ */ jsx32("p", { className: "text-sm text-muted-foreground", children: "This vault is on a chain that isn't configured." }) : error ? /* @__PURE__ */ jsxs30("p", { role: "alert", className: "break-words text-sm text-red-600", children: [
          "Couldn't load this vault on ",
          chain.name,
          ". Is it an ERC-4626 vault?"
        ] }) : !isReady ? /* @__PURE__ */ jsx32("p", { role: "status", className: "text-sm text-muted-foreground", children: "Loading vault\u2026" }) : /* @__PURE__ */ jsxs30(Fragment10, { children: [
          /* @__PURE__ */ jsxs30("dl", { className: "flex flex-col gap-1.5 text-sm", children: [
            account && /* @__PURE__ */ jsx32(Row, { label: "Your deposit", value: format(depositedAssets), isStrong: true }),
            /* @__PURE__ */ jsx32(
              Row,
              {
                label: `1 ${shareSymbol}`,
                value: sharePrice === void 0 ? "\u2026" : `${Number(
                  formatUnits9(sharePrice, assetDecimals)
                ).toLocaleString("en-US", {
                  maximumSignificantDigits: 5
                })} ${assetSymbol}`
              }
            ),
            /* @__PURE__ */ jsx32(Row, { label: "Total in vault", value: format(totalAssets) })
          ] }),
          /* @__PURE__ */ jsx32("div", { className: "grid grid-cols-2 gap-2", children: ["deposit", "withdraw"].map((option) => /* @__PURE__ */ jsx32(
            Button,
            {
              type: "button",
              size: "sm",
              variant: mode === option ? "outline" : "secondary",
              "aria-pressed": mode === option,
              disabled: withdrawal.isBusy,
              onClick: () => switchMode(option),
              className: cn("border", mode === option && "border-primary"),
              children: option === "deposit" ? "Deposit" : "Withdraw"
            },
            option
          )) }),
          mode === "deposit" ? /* @__PURE__ */ jsxs30(Fragment10, { children: [
            /* @__PURE__ */ jsx32(
              TokenAmountInput,
              {
                value: amount,
                onValueChange: setAmount,
                chainId,
                currencies: [
                  {
                    name: assetName,
                    symbol: assetSymbol,
                    decimals: assetDecimals,
                    addresses: { [chainId]: asset }
                  }
                ]
              }
            ),
            /* @__PURE__ */ jsxs30("div", { className: "flex flex-col gap-1 text-sm text-muted-foreground empty:hidden", children: [
              preview !== void 0 && !!value && /* @__PURE__ */ jsxs30("p", { children: [
                "You get about ",
                formatAmount(preview, shareDecimals),
                " ",
                shareSymbol
              ] }),
              maxDeposit === 0n && /* @__PURE__ */ jsx32("p", { children: "This vault says it isn't accepting deposits right now. A deposit may fail." }),
              isOverDepositLimit && /* @__PURE__ */ jsxs30("p", { className: "text-red-600", children: [
                "You can deposit at most ",
                format(maxDeposit),
                " right now."
              ] })
            ] }),
            /* @__PURE__ */ jsx32(
              ApproveAndCallButton,
              {
                token: asset,
                spender: vault,
                amount: value ?? 0n,
                chainId,
                disabled: !value || isOverDepositLimit,
                approveLabel: `Approve ${assetSymbol}`,
                call: {
                  address: vault,
                  abi: erc4626Abi,
                  functionName: "deposit",
                  args: [value ?? 0n, account]
                },
                onSuccess: (hash) => {
                  setDeposit(hash);
                  setAmount("");
                },
                children: "Deposit"
              }
            ),
            /* @__PURE__ */ jsx32(
              TxStatus,
              {
                hash: deposit,
                chainId,
                pendingMessage: "Depositing\u2026",
                confirmedMessage: "Deposit confirmed",
                revertedMessage: "The deposit failed",
                onConfirmed: () => {
                  void refreshReads();
                  onSuccess?.({ type: "deposit", hash: deposit });
                }
              }
            )
          ] }) : /* @__PURE__ */ jsxs30(Fragment10, { children: [
            /* @__PURE__ */ jsxs30("div", { className: "flex flex-col gap-2", children: [
              /* @__PURE__ */ jsxs30("label", { htmlFor: inputId, className: "text-sm font-medium", children: [
                "Amount in ",
                assetSymbol
              ] }),
              /* @__PURE__ */ jsxs30("div", { className: "flex gap-2", children: [
                /* @__PURE__ */ jsx32(
                  Input,
                  {
                    id: inputId,
                    placeholder: "Enter amount",
                    inputMode: "decimal",
                    autoComplete: "off",
                    value: amount,
                    disabled: withdrawal.isBusy,
                    onChange: (event) => {
                      setAmount(event.target.value);
                      setIsWithdrawingAll(false);
                    }
                  }
                ),
                /* @__PURE__ */ jsx32(
                  Button,
                  {
                    type: "button",
                    variant: "outline",
                    disabled: !depositedAssets || withdrawal.isBusy,
                    onClick: () => {
                      setAmount(formatUnits9(depositedAssets, assetDecimals));
                      setIsWithdrawingAll(true);
                    },
                    children: "All"
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ jsxs30(
              "div",
              {
                className: "flex flex-col gap-1 text-sm empty:hidden",
                "aria-live": "polite",
                children: [
                  !account && /* @__PURE__ */ jsx32("p", { className: "text-muted-foreground", children: "Connect your wallet to withdraw." }),
                  shares === 0n && /* @__PURE__ */ jsx32("p", { className: "text-muted-foreground", children: "You have nothing in this vault." }),
                  !!amount && !value && /* @__PURE__ */ jsxs30("p", { className: "text-red-600", children: [
                    "Enter an amount above 0 with at most ",
                    assetDecimals,
                    " decimal places."
                  ] }),
                  canSimulate && simulation.isError && /* @__PURE__ */ jsx32("p", { className: "break-words text-red-600", children: !isWithdrawingAll && depositedAssets !== void 0 && value > depositedAssets ? `That's more than your deposit of ${format(depositedAssets)}.` : maxWithdraw !== void 0 && maxWithdraw < value ? `The vault only has ${format(maxWithdraw)} available for you to withdraw right now.` : getWalletErrorMessage(simulation.error) }),
                  withdrawal.error && /* @__PURE__ */ jsx32("p", { className: "break-words text-red-600", children: withdrawal.error }),
                  withdrawal.hash && !withdrawal.isBusy && !withdrawal.error && /* @__PURE__ */ jsx32("p", { children: "Withdrawal confirmed." })
                ]
              }
            ),
            /* @__PURE__ */ jsx32(
              Button,
              {
                type: "button",
                onClick: handleWithdraw,
                disabled: !simulation.isSuccess || !canSimulate || withdrawal.isBusy,
                children: getActionLabel(withdrawal.step, "Withdraw")
              }
            )
          ] })
        ] })
      ]
    }
  );
}
function Row({
  label,
  value,
  isStrong
}) {
  return /* @__PURE__ */ jsxs30("div", { className: "flex items-baseline justify-between gap-3", children: [
    /* @__PURE__ */ jsx32("dt", { className: "text-muted-foreground", children: label }),
    /* @__PURE__ */ jsx32("dd", { className: cn("min-w-0 break-words text-right", isStrong && "font-semibold"), children: value })
  ] });
}

// src/components/VestingSchedule.tsx
import * as React28 from "react";
import {
  useAccount as useAccount21,
  useBalance as useBalance2,
  useChainId as useChainId21,
  useChains as useChains16,
  useReadContracts as useReadContracts8
} from "wagmi";
import { erc20Abi as erc20Abi10, isAddressEqual as isAddressEqual8, parseAbi as parseAbi12 } from "viem";
import { Fragment as Fragment11, jsx as jsx33, jsxs as jsxs31 } from "react/jsx-runtime";
var walletAbi = parseAbi12([
  "function start() view returns (uint256)",
  "function end() view returns (uint256)",
  "function owner() view returns (address)",
  "function cliff() view returns (uint256)"
]);
var nativeAbi = parseAbi12([
  "function released() view returns (uint256)",
  "function releasable() view returns (uint256)",
  "function vestedAmount(uint64 timestamp) view returns (uint256)",
  "function release()"
]);
var tokenAbi = parseAbi12([
  "function released(address token) view returns (uint256)",
  "function releasable(address token) view returns (uint256)",
  "function vestedAmount(address token, uint64 timestamp) view returns (uint256)",
  "function release(address token)"
]);
var sampleCount = 24;
function VestingSchedule({
  vestingWallet,
  token,
  chainId: chainIdProp,
  title = "Vesting schedule",
  onReleased,
  className
}) {
  const { address: account } = useAccount21();
  const currentChainId = useChainId21();
  const chains = useChains16();
  const chainId = chainIdProp ?? currentChainId;
  const native = chains.find(({ id }) => id === chainId)?.nativeCurrency;
  const action = useContractAction(chainId);
  const refreshReads = useRefreshReads();
  const [now, setNow] = React28.useState(() => Math.floor(Date.now() / 1e3));
  const base = { chainId, address: vestingWallet };
  const wallet = useReadContracts8({
    contracts: [
      { ...base, abi: walletAbi, functionName: "start" },
      { ...base, abi: walletAbi, functionName: "end" },
      { ...base, abi: walletAbi, functionName: "owner" },
      // Only wallets with the cliff extension have this.
      { ...base, abi: walletAbi, functionName: "cliff" }
    ]
  });
  const start = toNumber(wallet.data?.[0].result);
  const end = toNumber(wallet.data?.[1].result);
  const owner = wallet.data?.[2].result;
  const cliff = toNumber(wallet.data?.[3].result);
  const amounts = useReadContracts8({
    contracts: token ? [
      { ...base, abi: tokenAbi, functionName: "released", args: [token] },
      { ...base, abi: tokenAbi, functionName: "releasable", args: [token] }
    ] : [
      { ...base, abi: nativeAbi, functionName: "released" },
      { ...base, abi: nativeAbi, functionName: "releasable" }
    ]
  });
  const released = amounts.data?.[0].result;
  const releasable = amounts.data?.[1].result;
  const nativeBalance = useBalance2({
    address: vestingWallet,
    chainId,
    query: { enabled: !token }
  });
  const tokenReads = useReadContracts8({
    contracts: [
      {
        chainId,
        address: token,
        abi: erc20Abi10,
        functionName: "balanceOf",
        args: [vestingWallet]
      },
      { chainId, address: token, abi: erc20Abi10, functionName: "symbol" },
      { chainId, address: token, abi: erc20Abi10, functionName: "decimals" }
    ],
    query: { enabled: !!token }
  });
  const balance = token ? tokenReads.data?.[0].result : nativeBalance.data?.value;
  const symbol = (token ? tokenReads.data?.[1].result : native?.symbol) ?? "";
  const decimals = (token ? tokenReads.data?.[2].result : native?.decimals) ?? 18;
  const times = React28.useMemo(() => {
    if (start === void 0 || end === void 0 || end <= start) return [];
    const samples = Array.from(
      { length: sampleCount + 1 },
      (_, i) => Math.round(start + (end - start) * i / sampleCount)
    );
    if (cliff && cliff > start && cliff <= end) samples.push(cliff - 1, cliff);
    return [...new Set(samples)].sort((a, b) => a - b);
  }, [start, end, cliff]);
  const curve = useReadContracts8({
    contracts: times.map(
      (time) => token ? {
        ...base,
        abi: tokenAbi,
        functionName: "vestedAmount",
        args: [token, BigInt(time)]
      } : {
        ...base,
        abi: nativeAbi,
        functionName: "vestedAmount",
        args: [BigInt(time)]
      }
    ),
    query: { enabled: times.length > 0 }
  });
  const curveResults = curve.data ?? [];
  const points = times.flatMap((time, index) => {
    const amount = curveResults[index]?.result;
    return amount === void 0 ? [] : [{ time, amount }];
  });
  const refetchAmounts = amounts.refetch;
  React28.useEffect(() => {
    const timer = setInterval(() => {
      setNow(Math.floor(Date.now() / 1e3));
      void refetchAmounts();
    }, 3e4);
    return () => clearInterval(timer);
  }, [refetchAmounts]);
  const isReady = start !== void 0 && end !== void 0 && released !== void 0 && releasable !== void 0 && balance !== void 0;
  const isFailed = !isReady && (wallet.isError || amounts.isError || wallet.data?.[0].status === "failure" || amounts.data?.[0].status === "failure" || tokenReads.data?.[0].status === "failure");
  const total = isReady ? balance + released : 0n;
  const locked = isReady ? balance - releasable : 0n;
  const format = (amount) => `${formatAmount(amount, decimals, 4)} ${symbol}`;
  const handleRelease = async () => {
    const hash = await action.run(
      token ? { ...base, abi: tokenAbi, functionName: "release", args: [token] } : { ...base, abi: nativeAbi, functionName: "release" }
    );
    if (!hash) return;
    await refreshReads();
    onReleased?.(hash);
  };
  const isOwner = !!account && !!owner && isAddressEqual8(account, owner);
  return /* @__PURE__ */ jsxs31(
    "section",
    {
      className: cn(
        "flex w-full max-w-md flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs31("div", { className: "space-y-1", children: [
          /* @__PURE__ */ jsx33("h3", { className: "font-semibold leading-tight", children: title }),
          isReady && /* @__PURE__ */ jsx33("p", { className: "text-sm text-muted-foreground", children: now < start ? `Starts in ${formatDuration(start - now)}` : now >= end ? `Fully unlocked since ${formatDate(end)}` : cliff && now < cliff ? `First unlock in ${formatDuration(cliff - now)}` : `Fully unlocked in ${formatDuration(end - now)}` })
        ] }),
        isFailed ? /* @__PURE__ */ jsx33("p", { role: "alert", className: "text-sm text-red-600", children: "Couldn't read a vesting schedule at this address." }) : !isReady ? /* @__PURE__ */ jsx33("p", { role: "status", className: "text-sm text-muted-foreground", children: "Loading schedule\u2026" }) : /* @__PURE__ */ jsxs31(Fragment11, { children: [
          /* @__PURE__ */ jsxs31("dl", { className: "grid grid-cols-3 gap-3 text-sm", children: [
            /* @__PURE__ */ jsx33(Stat, { label: "Ready to release", value: format(releasable) }),
            /* @__PURE__ */ jsx33(Stat, { label: "Released", value: format(released) }),
            /* @__PURE__ */ jsx33(Stat, { label: "Still locked", value: format(locked) })
          ] }),
          points.length > 1 && total > 0n && /* @__PURE__ */ jsx33(
            VestingChart,
            {
              points,
              total,
              now,
              format
            }
          ),
          /* @__PURE__ */ jsxs31("div", { className: "flex flex-col gap-2", children: [
            /* @__PURE__ */ jsx33(
              Button,
              {
                type: "button",
                onClick: handleRelease,
                disabled: !account || releasable === 0n || action.isBusy,
                children: getActionLabel(
                  action.step,
                  releasable > 0n ? `Release ${format(releasable)}` : "Nothing to release yet"
                )
              }
            ),
            /* @__PURE__ */ jsxs31("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: [
              !account ? /* @__PURE__ */ jsx33("p", { className: "text-muted-foreground", children: "Connect a wallet to release what's unlocked." }) : owner && !isOwner && /* @__PURE__ */ jsxs31("p", { className: "text-muted-foreground", children: [
                "Anyone can release. The funds always go to",
                " ",
                /* @__PURE__ */ jsx33("span", { title: owner, children: shortenAddress2(owner) }),
                "."
              ] }),
              action.error && /* @__PURE__ */ jsx33("p", { className: "break-words text-red-600", children: action.error }),
              action.hash && !action.isBusy && !action.error && /* @__PURE__ */ jsx33("p", { children: "Released." })
            ] })
          ] })
        ] })
      ]
    }
  );
}
function toNumber(value) {
  return value === void 0 ? void 0 : Number(value);
}
function Stat({ label, value }) {
  return /* @__PURE__ */ jsxs31("div", { className: "min-w-0", children: [
    /* @__PURE__ */ jsx33("dt", { className: "text-xs text-muted-foreground", children: label }),
    /* @__PURE__ */ jsx33("dd", { className: "break-words font-semibold", children: value })
  ] });
}
function VestingChart({
  points,
  total,
  now,
  format
}) {
  const [active, setActive] = React28.useState();
  const first = points[0].time;
  const last = points[points.length - 1].time;
  const getX = (time) => (time - first) / (last - first) * 100;
  const getY = (amount) => 100 - Number(amount * 10000n / total) / 100;
  const line = points.map(({ time, amount }) => `${getX(time)},${getY(amount)}`).join(" ");
  const hovered = active === void 0 ? void 0 : points[active];
  const isRunning = now > first && now < last;
  const handleMove = (event) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const time = first + (event.clientX - left) / width * (last - first);
    let nearest = 0;
    points.forEach((point, index) => {
      if (Math.abs(point.time - time) < Math.abs(points[nearest].time - time)) {
        nearest = index;
      }
    });
    setActive(nearest);
  };
  return /* @__PURE__ */ jsxs31("figure", { className: "flex flex-col gap-1.5 text-xs text-muted-foreground", children: [
    /* @__PURE__ */ jsxs31("div", { className: "flex justify-between gap-3", children: [
      /* @__PURE__ */ jsx33("span", { children: "Unlocked over time" }),
      /* @__PURE__ */ jsx33("span", { className: "text-foreground", children: hovered ? `${formatDate(hovered.time)}: ${format(hovered.amount)}` : `Total ${format(total)}` })
    ] }),
    /* @__PURE__ */ jsxs31(
      "div",
      {
        className: "relative h-28 touch-pan-y border-b",
        onPointerMove: handleMove,
        onPointerLeave: () => setActive(void 0),
        children: [
          /* @__PURE__ */ jsxs31(
            "svg",
            {
              viewBox: "0 0 100 100",
              preserveAspectRatio: "none",
              className: "absolute inset-0 h-full w-full overflow-visible text-[#257de0] dark:text-[#338ced]",
              "aria-hidden": true,
              children: [
                /* @__PURE__ */ jsx33(
                  "polygon",
                  {
                    points: `0,100 ${line} 100,100`,
                    fill: "currentColor",
                    fillOpacity: 0.1
                  }
                ),
                /* @__PURE__ */ jsx33(
                  "polyline",
                  {
                    points: line,
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: 2,
                    strokeLinejoin: "round",
                    strokeLinecap: "round",
                    vectorEffect: "non-scaling-stroke"
                  }
                )
              ]
            }
          ),
          isRunning && /* @__PURE__ */ jsx33(
            "div",
            {
              className: "absolute inset-y-0 border-l border-dashed border-muted-foreground",
              style: { left: `${getX(now)}%` },
              children: /* @__PURE__ */ jsx33(
                "span",
                {
                  className: cn(
                    "absolute top-0 whitespace-nowrap px-1",
                    getX(now) > 50 ? "right-0" : "left-0"
                  ),
                  children: "Today"
                }
              )
            }
          ),
          hovered && /* @__PURE__ */ jsxs31(Fragment11, { children: [
            /* @__PURE__ */ jsx33(
              "div",
              {
                className: "absolute inset-y-0 border-l",
                style: { left: `${getX(hovered.time)}%` }
              }
            ),
            /* @__PURE__ */ jsx33(
              "div",
              {
                className: "absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-[#257de0] dark:bg-[#338ced]",
                style: {
                  left: `${getX(hovered.time)}%`,
                  top: `${getY(hovered.amount)}%`
                }
              }
            )
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxs31("div", { className: "flex justify-between", children: [
      /* @__PURE__ */ jsx33("span", { children: formatDate(first) }),
      /* @__PURE__ */ jsx33("span", { children: formatDate(last) })
    ] }),
    /* @__PURE__ */ jsxs31("details", { children: [
      /* @__PURE__ */ jsx33("summary", { className: "cursor-pointer", children: "Show as table" }),
      /* @__PURE__ */ jsxs31("table", { className: "mt-1.5 w-full tabular-nums", children: [
        /* @__PURE__ */ jsx33("thead", { children: /* @__PURE__ */ jsxs31("tr", { className: "border-b text-left", children: [
          /* @__PURE__ */ jsx33("th", { className: "py-1 font-medium", children: "Date" }),
          /* @__PURE__ */ jsx33("th", { className: "py-1 text-right font-medium", children: "Unlocked" })
        ] }) }),
        /* @__PURE__ */ jsx33("tbody", { children: points.map(({ time, amount }) => /* @__PURE__ */ jsxs31("tr", { className: "border-b", children: [
          /* @__PURE__ */ jsx33("td", { className: "py-1", children: formatDate(time) }),
          /* @__PURE__ */ jsx33("td", { className: "py-1 text-right", children: format(amount) })
        ] }, time)) })
      ] })
    ] })
  ] });
}

// src/components/WithdrawalTracker.tsx
import * as React29 from "react";
import { useQuery as useQuery7 } from "@tanstack/react-query";
import { Check as Check5, Loader2 as Loader29 } from "lucide-react";
import { useAccount as useAccount22, useChains as useChains17, useConfig as useConfig6, usePublicClient as usePublicClient5 } from "wagmi";
import { getWalletClient } from "wagmi/actions";
import {
  isAddressEqual as isAddressEqual9,
  parseAbi as parseAbi13
} from "viem";
import {
  buildProveWithdrawal,
  finalizeWithdrawal,
  getGame,
  getTimeToFinalize,
  getTimeToProve,
  getWithdrawalStatus,
  getWithdrawals,
  proveWithdrawal,
  waitToProve
} from "viem/op-stack";
import { jsx as jsx34, jsxs as jsxs32 } from "react/jsx-runtime";
var portalAbi = parseAbi13([
  "function numProofSubmitters(bytes32 withdrawalHash) view returns (uint256)",
  "function proofSubmitters(bytes32 withdrawalHash, uint256 index) view returns (address)"
]);
var NoWithdrawalError = class extends Error {
};
var FailedWithdrawalError = class extends Error {
};
async function getWithdrawal(client, hash) {
  const receipt = await client.getTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new FailedWithdrawalError();
  const [withdrawal] = getWithdrawals(receipt);
  if (!withdrawal) throw new NoWithdrawalError();
  const { timestamp } = await client.getBlock({
    blockNumber: receipt.blockNumber
  });
  return {
    withdrawal,
    timestamp: Number(timestamp),
    receipt: {
      ...receipt,
      // Some chains look withdrawals up by time, and not every RPC includes it.
      logs: receipt.logs.map((log) => ({ ...log, blockTimestamp: timestamp }))
    }
  };
}
async function getProgress(l1, l2Chain, { receipt, withdrawal }) {
  const parameters = { receipt, targetChain: l2Chain };
  const status = await getWithdrawalStatus(l1, parameters);
  let seconds;
  if (status === "waiting-to-prove") {
    seconds = await getTimeToProve(l1, parameters).then(
      (time) => time.seconds,
      () => void 0
    );
  } else if (status === "waiting-to-finalize") {
    seconds = await getTimeToFinalize(l1, {
      withdrawalHash: withdrawal.withdrawalHash,
      targetChain: l2Chain
    }).then(
      (time) => time.seconds,
      () => void 0
    );
  }
  return {
    status,
    readyAt: seconds ? Date.now() / 1e3 + seconds : void 0
  };
}
async function getBlockNumberAt(client, timestamp) {
  const latest = await client.getBlock();
  const parent = await client.getBlock({ blockNumber: latest.number - 1n });
  const blockTime = latest.timestamp - parent.timestamp;
  const difference = latest.timestamp - timestamp;
  if (difference <= 0n) return latest.number;
  return latest.number - (difference + blockTime - 1n) / blockTime;
}
async function buildProof(l1, l2, l2Chain, { receipt, withdrawal, timestamp }, account) {
  const found = await waitToProve(l1, {
    receipt,
    targetChain: l2Chain
  });
  let { output } = found;
  if (found.game.metadata !== "0x") {
    const { usesSuperRoots } = found.game;
    const game = await getGame(l1, {
      targetChain: l2Chain,
      l2BlockNumber: usesSuperRoots ? BigInt(timestamp) : receipt.blockNumber
    });
    output = {
      outputIndex: game.index,
      outputRoot: game.rootClaim,
      timestamp: game.timestamp,
      l2BlockNumber: usesSuperRoots ? await getBlockNumberAt(l2, game.l2BlockNumber) : game.l2BlockNumber
    };
  }
  try {
    return await buildProveWithdrawal(l2, {
      account,
      withdrawal,
      output
    });
  } catch (cause) {
    throw new Error(
      `Couldn't get proof of the withdrawal from ${l2Chain.name}. This app's connection to it may not support that.`,
      { cause }
    );
  }
}
async function getProofSubmitter(l1, portal, withdrawalHash) {
  try {
    const contract = { address: portal, abi: portalAbi };
    const count = await l1.readContract({
      ...contract,
      functionName: "numProofSubmitters",
      args: [withdrawalHash]
    });
    return await l1.readContract({
      ...contract,
      functionName: "proofSubmitters",
      args: [withdrawalHash, count - 1n]
    });
  } catch {
    return void 0;
  }
}
var statuses = [
  "waiting-to-prove",
  "ready-to-prove",
  "waiting-to-finalize",
  "ready-to-finalize",
  "finalized"
];
function WithdrawalTracker({
  hash,
  l2ChainId,
  l1ChainId: l1ChainIdProp,
  title = "Withdrawal",
  onStatusChange,
  className
}) {
  const config = useConfig6();
  const { address: account } = useAccount22();
  const chains = useChains17();
  const l2Chain = chains.find(({ id }) => id === l2ChainId);
  const l1ChainId = l1ChainIdProp ?? l2Chain?.sourceId;
  const l1Chain = chains.find(({ id }) => id === l1ChainId);
  const portal = l2Chain?.contracts?.portal?.[l1ChainId ?? 0]?.address;
  const isSupported = !!l1Chain && !!portal;
  const l1 = usePublicClient5({ chainId: l1ChainId });
  const l2 = usePublicClient5({ chainId: l2ChainId });
  const action = useContractAction(l1ChainId ?? 0);
  const refreshReads = useRefreshReads();
  const source = useQuery7({
    queryKey: ["hone-withdrawal", l2ChainId, hash],
    queryFn: () => getWithdrawal(l2, hash),
    enabled: isSupported && !!l2,
    staleTime: Infinity,
    // Right after sending there's no receipt yet, so keep asking.
    retry: (count, error2) => count < 5 && !(error2 instanceof NoWithdrawalError) && !(error2 instanceof FailedWithdrawalError)
  });
  const progress = useQuery7({
    queryKey: ["hone-withdrawal-progress", l1ChainId, l2ChainId, hash],
    queryFn: () => getProgress(l1, l2Chain, source.data),
    enabled: isSupported && !!l1 && !!source.data,
    refetchInterval: ({ state }) => state.data?.status === "finalized" ? false : 6e4
  });
  const status = progress.data?.status;
  const stage = status ? statuses.indexOf(status) : 0;
  const onStatusChangeRef = React29.useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;
  React29.useEffect(() => {
    if (status) onStatusChangeRef.current?.(status);
  }, [status]);
  const handleProve = async () => {
    const confirmed = await action.run(async () => {
      const request = await buildProof(
        l1,
        l2,
        l2Chain,
        source.data,
        account
      );
      const wallet = await getWalletClient(config, { chainId: l1ChainId });
      return proveWithdrawal(wallet, request);
    });
    if (confirmed) await progress.refetch();
  };
  const handleFinalize = async () => {
    const confirmed = await action.run(async () => {
      const { withdrawal } = source.data;
      const submitter = await getProofSubmitter(
        l1,
        portal,
        withdrawal.withdrawalHash
      );
      const wallet = await getWalletClient(config, { chainId: l1ChainId });
      return finalizeWithdrawal(wallet, {
        withdrawal,
        targetChain: l2Chain,
        proofSubmitter: submitter && account && !isAddressEqual9(submitter, account) ? submitter : void 0
      });
    });
    if (confirmed) {
      await Promise.all([progress.refetch(), refreshReads()]);
    }
  };
  const readyAt = progress.data?.readyAt;
  const wait = readyAt ? `Ready in about ${formatDuration(readyAt - Date.now() / 1e3)}, around ${formatDateTime(readyAt)}.` : "This can take a while longer.";
  const l1Name = l1Chain?.name;
  const l2Name = l2Chain?.name;
  let error = "";
  if (!l2Chain || l1ChainId && !l1Chain) {
    error = "This app isn't connected to one of the networks.";
  } else if (!isSupported) {
    error = `Withdrawals from ${l2Name} can't be tracked here.`;
  } else if (source.error instanceof NoWithdrawalError) {
    error = "This transaction isn't a withdrawal.";
  } else if (source.error instanceof FailedWithdrawalError) {
    error = "The withdrawal transaction failed, so nothing left your wallet.";
  }
  const failed = source.isError ? source : progress.isError ? progress : void 0;
  const steps = [
    {
      title: `Withdraw from ${l2Name}`,
      text: source.data && `Sent ${formatDateTime(source.data.timestamp)}.`,
      // The first step is done once its transaction is.
      doneAt: 0
    },
    {
      title: `Prove on ${l1Name}`,
      text: status === "waiting-to-prove" ? `${l1Name} first has to hear about the withdrawal. ${wait}` : status === "ready-to-prove" ? "Show that you made the withdrawal. This starts the safety wait." : void 0,
      doneAt: 2,
      action: status === "ready-to-prove" && {
        label: "Prove withdrawal",
        onClick: handleProve
      }
    },
    {
      title: "Safety wait",
      text: status === "waiting-to-finalize" ? `Gives time to catch fraud. ${wait} You can close this page.` : void 0,
      doneAt: 3
    },
    {
      title: `Receive on ${l1Name}`,
      text: status === "ready-to-finalize" ? "One last transaction moves the funds to you." : status === "finalized" ? "The withdrawal is complete." : void 0,
      doneAt: 4,
      action: status === "ready-to-finalize" && {
        label: "Finish withdrawal",
        onClick: handleFinalize
      }
    }
  ];
  const currentStep = status ? steps.findIndex(({ doneAt }) => stage < doneAt) : -1;
  return /* @__PURE__ */ jsxs32(
    "section",
    {
      className: cn(
        "flex w-full max-w-md flex-col gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-sm",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs32("div", { className: "space-y-1", children: [
          /* @__PURE__ */ jsx34("h3", { className: "font-semibold leading-tight", children: title }),
          isSupported && /* @__PURE__ */ jsxs32("p", { className: "text-sm text-muted-foreground", children: [
            l2Name,
            " to ",
            l1Name
          ] })
        ] }),
        error ? /* @__PURE__ */ jsx34("p", { role: "alert", className: "text-sm text-red-600", children: error }) : !status ? failed ? /* @__PURE__ */ jsxs32("div", { className: "flex flex-col items-start gap-2 text-sm", role: "alert", children: [
          /* @__PURE__ */ jsx34("p", { className: "text-red-600", children: "Couldn't load this withdrawal." }),
          /* @__PURE__ */ jsx34(
            Button,
            {
              type: "button",
              size: "sm",
              variant: "outline",
              onClick: () => failed.refetch(),
              children: "Try again"
            }
          )
        ] }) : /* @__PURE__ */ jsx34("p", { role: "status", className: "text-sm text-muted-foreground", children: "Loading your withdrawal\u2026" }) : /* @__PURE__ */ jsx34("ol", { className: "flex flex-col", children: steps.map((step, index) => {
          const isDone = stage >= step.doneAt;
          const isCurrent = index === currentStep;
          const isLast = index === steps.length - 1;
          return /* @__PURE__ */ jsxs32(
            "li",
            {
              "aria-current": isCurrent ? "step" : void 0,
              className: "flex gap-3",
              children: [
                /* @__PURE__ */ jsxs32("div", { className: "flex flex-col items-center", children: [
                  /* @__PURE__ */ jsx34(
                    "span",
                    {
                      className: cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
                        isDone && "border-emerald-600 bg-emerald-600 text-white",
                        isCurrent && "border-foreground",
                        !isDone && !isCurrent && "text-muted-foreground"
                      ),
                      children: isDone ? /* @__PURE__ */ jsx34(Check5, { className: "h-3.5 w-3.5", "aria-label": "Done" }) : isCurrent && !step.action ? /* @__PURE__ */ jsx34(Loader29, { className: "h-3.5 w-3.5 animate-spin", "aria-hidden": true }) : index + 1
                    }
                  ),
                  !isLast && /* @__PURE__ */ jsx34(
                    "span",
                    {
                      className: cn(
                        "my-1 w-px flex-1",
                        isDone ? "bg-emerald-600" : "bg-border"
                      )
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs32(
                  "div",
                  {
                    className: cn(
                      "flex min-w-0 flex-1 flex-col gap-2 text-sm",
                      !isLast && "pb-4"
                    ),
                    children: [
                      /* @__PURE__ */ jsx34(
                        "p",
                        {
                          className: cn(
                            "pt-0.5 font-medium",
                            !isDone && !isCurrent && "text-muted-foreground"
                          ),
                          children: step.title
                        }
                      ),
                      step.text && /* @__PURE__ */ jsx34("p", { className: "text-muted-foreground", children: step.text }),
                      step.action && /* @__PURE__ */ jsx34(
                        Button,
                        {
                          type: "button",
                          size: "sm",
                          className: "self-start",
                          onClick: step.action.onClick,
                          disabled: !account || action.isBusy,
                          children: account ? getActionLabel(action.step, step.action.label) : "Connect wallet to continue"
                        }
                      )
                    ]
                  }
                )
              ]
            },
            index
          );
        }) }),
        /* @__PURE__ */ jsx34("div", { className: "text-sm empty:hidden", "aria-live": "polite", children: action.error && /* @__PURE__ */ jsx34("p", { className: "break-words text-red-600", children: action.error }) })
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
  DelegateVotes,
  GasFeePreview,
  MerkleClaim,
  ProposalCard,
  RecipientCheck,
  SignContentButton,
  SignedContent,
  SiweButton,
  SplitPaymentDrawer,
  SubscribeButton,
  SupporterWall,
  TicketPass,
  TicketScanner,
  TipDrawer,
  TokenAmountInput,
  TokenGate,
  TxPreview,
  TxStatus,
  VaultCard,
  VestingSchedule,
  WithdrawalTracker,
  findLookalike,
  formatSiweMessage,
  getPaymentUri,
  getRememberedRecipients,
  getSplitBps,
  getWalletErrorMessage,
  rememberRecipient,
  splitAmount,
  usdToTokenAmount
};
