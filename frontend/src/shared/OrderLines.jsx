import { formatPrice } from './format'
import './OrderLines.css'

export function OrderLines({ items = [], totalAmount = 0 }) {
  return (
    <div className="obs-table-wrap">
      <table className="obs-table">
        <thead>
          <tr>
            <th scope="col">ISBN</th>
            <th scope="col">Title</th>
            <th scope="col" className="num">Quantity</th>
            <th scope="col" className="num">Unit price</th>
            <th scope="col" className="num">Line total</th>
          </tr>
        </thead>
        <tbody className="stagger-rows">
          {items.map((item) => (
            <tr key={item.isbn}>
              <td className="font-mono-data">{item.isbn}</td>
              <td>{item.title}</td>
              <td className="num">{item.quantity}</td>
              <td className="num font-mono-data">{formatPrice(item.unitPrice)}</td>
              <td className="num font-mono-data">{formatPrice(item.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="obs-order-total">
            <td colSpan="4">Total</td>
            <td className="num font-mono-data">{formatPrice(totalAmount)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
