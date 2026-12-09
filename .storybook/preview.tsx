import type { Preview } from '@storybook/react-vite'
import '../src/index.css'

const preview: Preview = {
  decorators: [(Story, context) => {
    const title = String(context.title ?? "");
    const isCashier =
      title.startsWith("Foundations/") ||
      title.startsWith("Atoms/") ||
      title.startsWith("Molecules/") ||
      title.startsWith("Organisms/") ||
      title.startsWith("Templates/");
    const isDark = context.globals.theme === "dark";
    const scope = isCashier ? (isDark ? "cashier-ds" : "cashier-paper") : "";
    const brand = String(context.globals.brand ?? "novabet");
    const isFullBleed =
      title.startsWith("Foundations/") ||
      title.startsWith("Atoms/") ||
      title.startsWith("Molecules/") ||
      title === "Organisms/Bottom Sheets" ||
      title === "Organisms/Home Hub Modules" ||
      title === "Organisms/Transaction Status Card" ||
      title === "Organisms/KYC Verification" ||
      title.startsWith("Templates/");
    return (
      <div
        className={`${isDark ? "dark" : ""} ${scope} min-h-screen bg-background text-foreground`}
        data-brand={isCashier ? brand : undefined}
      >
        <div className={isCashier && isFullBleed ? "" : "p-6"}>
          <Story />
        </div>
      </div>
    );
  }],
  globalTypes: {
    theme: { description: "Theme", toolbar: { title: "Theme", items: ["light", "dark"], dynamicTitle: true } },
    brand: {
      description: "White-label brand",
      toolbar: {
        title: "Brand",
        items: ["novabet", "nordbank", "voltplay", "aurelia"],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "dark", brand: "novabet" },
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'todo' },
    options: {
      storySort: {
        order: [
          'Foundations',
          ['Design Tokens', 'Icons & 3D Marks'],
          'Atoms',
          ['Actions', 'Badges & Display', 'Inputs & Controls'],
          'Molecules',
          ['Widget Header', 'Cards & Rows', 'Navigation & Pickers', 'Feedback & Summaries'],
          'Organisms',
          [
            'Bonus Offer',
            'Home Hub Modules',
            'Bottom Sheets',
            'Deposit Timeline',
            'Transaction Status Card',
            'Payment Forms',
            'KYC Verification',
          ],
          'Templates',
          ['Deposit', 'Deposit Outcomes', 'Withdrawal', 'Withdrawal States', 'Transaction History'],
        ],
      },
    },
  },
}
export default preview
