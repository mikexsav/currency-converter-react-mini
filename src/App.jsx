import { useState } from 'react'

const CURRENCIES = ['USD', 'EUR', 'RUB', 'GBP', 'JPY', 'CNY', 'KZT', 'TRY', 'AED', 'CHF']

function App() {
  const [amount, setAmount] = useState('')
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('EUR')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSwap = () => {
    setFrom(to)
    setTo(from)
    setResult(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const value = parseFloat(amount)
    if (!amount || isNaN(value) || value <= 0) {
      setError('Введите корректную сумму')
      setResult(null)
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`https://open.er-api.com/v6/latest/${from}`)
      if (!response.ok) throw new Error('network')

      const data = await response.json()
      if (data.result !== 'success' || !data.rates[to]) throw new Error('rates')

      const rate = data.rates[to]
      setResult({
        value,
        converted: value * rate,
        rate,
        from,
        to
      })
    } catch {
      setError('Не удалось получить курс валют. Попробуйте позже.')
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  const format = (num) =>
    num.toLocaleString('ru-RU', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })

  return (
    <div className="page">
      <div className="card">
        <h1>Конвертер валют</h1>

        <form onSubmit={handleSubmit}>
          <input
            type="number"
            className="amount-input"
            placeholder="0"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value)
              setError('')
            }}
          />

          <div className="currency-row">
            <select value={from} onChange={(e) => setFrom(e.target.value)}>
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="swap-btn"
              onClick={handleSwap}
              title="Поменять местами"
            >
              to
            </button>

            <select value={to} onChange={(e) => setTo(e.target.value)}>
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="convert-btn" disabled={loading}>
            {loading ? 'Загрузка...' : 'Convert'}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        {result && (
          <div className="result">
            <p className="result-main">
              {format(result.value)} {result.from} = {format(result.converted)} {result.to}
            </p>
            <p className="result-rate">
              1 {result.from} = {format(result.rate)} {result.to}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
