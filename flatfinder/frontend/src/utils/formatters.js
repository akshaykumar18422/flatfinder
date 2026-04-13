const currencyFormatter = new Intl.NumberFormat('en-IN')

export const formatPrice = (value) => `Rs. ${currencyFormatter.format(Number(value) || 0)}`

export const formatDate = (value) => {
  if (!value) {
    return '--'
  }

  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
