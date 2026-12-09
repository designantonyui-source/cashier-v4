import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import {
  CardFields,
  DEFAULT_SAVED_CARDS,
  MethodDetails,
  MethodList,
  PaymentStatusPanel,
  methods as cashierMethods,
  type Transaction,
} from '@/App'
import {
  FormCard,
  RedirectPanel,
  ToggleCard,
} from '@/components/cashier-ds/primitives'

const meta: Meta = { title: 'Organisms/Payment Forms' }
export default meta
type Story = StoryObj

const methods = ['blik', 'bank-transfer', 'card'].map(id => cashierMethods.fiat.find(method => method.id === id)!)
const p24Method = cashierMethods.fiat.find(method => method.id === 'p24')!
const applePayMethod = cashierMethods.fiat.find(method => method.id === 'applepay')!

function ChoicesExample() {
  const [selected, setSelected] = useState('')
  return (
    <div className="grid max-w-xl gap-3">
      <MethodList methods={methods} label="Payment methods" onSelect={setSelected} />
      {selected && <p className="text-sm text-muted-foreground">Selected: {selected}</p>}
    </div>
  )
}
export const MethodChoices: Story = { render: () => <ChoicesExample /> }

function CardExample({ attempted = false }: { attempted?: boolean }) {
  const [details, setDetails] = useState({ number: '', expiry: '', cvc: '', holder: '' })
  const [saveCard, setSaveCard] = useState(false)
  return (
    <div className="grid max-w-xl gap-3">
      <FormCard>
        <CardFields
          details={details}
          attempted={attempted}
          onChange={(field, value) => setDetails(current => ({ ...current, [field]: value }))}
        />
      </FormCard>
      <ToggleCard
        id={attempted ? 'story-save-card-errors' : 'story-save-card'}
        label="Save card for later"
        description="Faster deposits next time. CVV still required."
        checked={saveCard}
        onCheckedChange={setSaveCard}
      />
    </div>
  )
}
export const CardDetails: Story = { render: () => <CardExample /> }
export const CardErrors: Story = { render: () => <CardExample attempted /> }

function SavedCardDepositExample() {
  const [amount, setAmount] = useState('250')
  const [cvc, setCvc] = useState('')
  const [bank, setBank] = useState('')
  const [code, setCode] = useState('')
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '', holder: '' })
  return (
    <div className="max-w-xl">
      <MethodDetails
        method={methods[2]}
        amount={amount}
        currency="PLN"
        amountError={null}
        cardDetails={card}
        cardAttempted={false}
        activeSavedCard={DEFAULT_SAVED_CARDS[0]}
        savedCardCvc={cvc}
        onSavedCardCvcChange={setCvc}
        onOpenSavedCards={() => {}}
        blikCode={code}
        setBlikCode={setCode}
        bank={bank}
        setBank={setBank}
        onAmountChange={setAmount}
        onCardChange={(field, value) => setCard(current => ({ ...current, [field]: value }))}
      />
    </div>
  )
}
export const SavedCardForm: Story = { name: 'Saved Card Deposit', render: () => <SavedCardDepositExample /> }

function BlikExample({ oneClick = false }: { oneClick?: boolean }) {
  const [amount, setAmount] = useState('100')
  const [code, setCode] = useState('')
  const [bank, setBank] = useState('')
  const [blikOneClick, setBlikOneClick] = useState(false)
  const [blikOneClickActive, setBlikOneClickActive] = useState(oneClick)
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '', holder: '' })
  return (
    <div className="max-w-xl">
      <MethodDetails
        method={{ ...methods[0], flow: 'blik' }}
        amount={amount}
        currency="PLN"
        amountError={null}
        cardDetails={card}
        cardAttempted={false}
        blikCode={code}
        setBlikCode={setCode}
        blikOneClick={blikOneClick}
        onBlikOneClickChange={setBlikOneClick}
        blikOneClickActive={blikOneClickActive}
        onUseBlikCodeInstead={() => setBlikOneClickActive(false)}
        bank={bank}
        setBank={setBank}
        onAmountChange={setAmount}
        onCardChange={(field, value) => setCard(current => ({ ...current, [field]: value }))}
      />
    </div>
  )
}
export const BlikAndFeeBreakdown: Story = { name: 'BLIK Deposit Form', render: () => <BlikExample /> }
export const BlikOneClickForm: Story = { name: 'BLIK 1-Click Active', render: () => <BlikExample oneClick /> }

function BankExample() {
  const [amount, setAmount] = useState('250')
  const [bank, setBank] = useState('')
  const [code, setCode] = useState('')
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '', holder: '' })
  return (
    <div className="max-w-xl">
      <MethodDetails
        method={p24Method}
        amount={amount}
        currency="PLN"
        amountError={null}
        cardDetails={card}
        cardAttempted={false}
        blikCode={code}
        setBlikCode={setCode}
        bank={bank}
        setBank={setBank}
        onAmountChange={setAmount}
        onCardChange={(field, value) => setCard(current => ({ ...current, [field]: value }))}
      />
    </div>
  )
}
export const BankTransferForm: Story = { name: 'Bank Transfer Form (Przelewy24)', render: () => <BankExample /> }

function WalletExample() {
  const [amount, setAmount] = useState('250')
  const [bank, setBank] = useState('')
  const [code, setCode] = useState('')
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '', holder: '' })
  return (
    <div className="max-w-xl">
      <MethodDetails
        method={applePayMethod}
        amount={amount}
        currency="PLN"
        amountError={null}
        cardDetails={card}
        cardAttempted={false}
        blikCode={code}
        setBlikCode={setCode}
        bank={bank}
        setBank={setBank}
        onAmountChange={setAmount}
        onCardChange={(field, value) => setCard(current => ({ ...current, [field]: value }))}
      />
    </div>
  )
}
export const WalletForm: Story = { name: 'Wallet Deposit Form (Apple Pay)', render: () => <WalletExample /> }

const statusTransaction: Transaction = { id: 1, reference: 'TXN-4F82B1C9', createdAt: '2026-11-07T18:00:00Z', method: 'BLIK', amount: 50, fee: 0, currency: 'PLN', status: 'pending' }

export const Pending: Story = { name: 'Status Pending', render: () => <div className="max-w-xl"><PaymentStatusPanel status="pending" method={methods[0]} amount={statusTransaction.amount} currency={statusTransaction.currency} transaction={statusTransaction} onChooseAnother={() => {}} /></div> }
export const Redirect: Story = { name: 'Status Redirect (Bank / P24)', render: () => <div className="grid min-h-[calc(100svh-3rem)] place-items-center"><div className="w-full max-w-xl"><RedirectPanel /></div></div> }
export const Redirect3ds: Story = { name: 'Status Redirect (Card 3DS)', render: () => <div className="grid min-h-[calc(100svh-3rem)] place-items-center"><div className="w-full max-w-xl"><RedirectPanel title="Opening 3D Secure" description="Verify with your bank — we'll bring you right back." /></div></div> }
export const Success: Story = { name: 'Status Success', render: () => <div className="max-w-xl"><PaymentStatusPanel status="success" method={methods[0]} amount={statusTransaction.amount} currency={statusTransaction.currency} transaction={{ ...statusTransaction, status: 'success' }} showActions={false} onChooseAnother={() => {}} /></div> }
export const Failed: Story = { name: 'Status Failed', render: () => <div className="max-w-xl"><PaymentStatusPanel status="failed" method={methods[0]} amount={statusTransaction.amount} currency={statusTransaction.currency} transaction={{ ...statusTransaction, status: 'failed', chargeState: 'not_charged' }} showActions={false} onChooseAnother={() => {}} /></div> }
