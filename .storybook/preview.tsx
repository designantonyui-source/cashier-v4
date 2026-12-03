import type { Preview } from '@storybook/react-vite'
import '../src/index.css'

const preview: Preview = {
  decorators: [(Story, context) => {
    const title = String(context.title ?? "");
    const isCashier =
      title.startsWith("Flows/") ||
      title.startsWith("Components/") ||
      title.startsWith("Design System/") ||
      title.startsWith("Cashier/");
    const isDark = context.globals.theme === "dark";
    const scope = isCashier ? (isDark ? "cashier-ds" : "cashier-paper") : "";
    const isFullBleed =
      title.startsWith("Flows/") ||
      title.startsWith("Cashier/Screens/") ||
      title === "Design System/Foundations" ||
      title === "Design System/Icons & 3D Marks";
    return (
      <div
        className={`${isDark ? "dark" : ""} ${scope} min-h-screen bg-background text-foreground`}
      >
        <div className={isCashier && isFullBleed ? "" : "p-6"}>
          <Story />
        </div>
      </div>
    );
  }],
  globalTypes: {
    theme: { description: "Theme", toolbar: { title: "Theme", items: ["light", "dark"], dynamicTitle: true } },
  },
  initialGlobals: { theme: "dark" },
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'todo' },
    options: {
      storySort: {
        order: [
          'Flows',
          ['Deposit', 'Deposit Outcomes', 'Withdrawal', 'Transaction History'],
          'Components',
          ['Bonus Offer', 'Payment Forms', 'Deposit Timeline', 'Controls'],
          'Design System',
          ['Foundations', 'Icons & 3D Marks'],
        ],
      },
    },
  },
}
export default preview
