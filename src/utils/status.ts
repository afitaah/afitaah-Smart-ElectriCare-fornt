// Status constants matching backend
export const CustomerStatus = {
  PENDING: 1,
  ACTIVE: 2,
  SUSPENDED: 3,
};

export const ConnectionStatus = {
  CONNECTED: 1,
  LOST: 2,
  UNDER_WARNING: 3,
};

export const BillingStatus = {
  UNBILLED: 1,
  BILLED: 2,
};

export const PaymentStatus = {
  UNPAID: 1,
  PAID: 2,
};

export const PrimarySecondaryStatus = {
  INACTIVE: 1,
  ACTIVE: 2,
};

// Status mapping functions for converting numbers to strings
export const getCustomerStatusLabel = (status: number): string => {
  const statusMap: { [key: number]: string } = {
    [CustomerStatus.PENDING]: 'Pending',
    [CustomerStatus.ACTIVE]: 'Active',
    [CustomerStatus.SUSPENDED]: 'Suspended',
  };
  return statusMap[status] || 'Unknown';
};

export const getConnectionStatusLabel = (status: number): string => {
  const statusMap: { [key: number]: string } = {
    [ConnectionStatus.CONNECTED]: 'Connected',
    [ConnectionStatus.LOST]: 'Lost',
    [ConnectionStatus.UNDER_WARNING]: 'Under Warning',
  };
  return statusMap[status] || 'Unknown';
};

export const getBillingStatusLabel = (status: number): string => {
  const statusMap: { [key: number]: string } = {
    [BillingStatus.UNBILLED]: 'Unbilled',
    [BillingStatus.BILLED]: 'Billed',
  };
  return statusMap[status] || 'Unknown';
};

export const getPaymentStatusLabel = (status: number): string => {
  const statusMap: { [key: number]: string } = {
    [PaymentStatus.UNPAID]: 'Unpaid',
    [PaymentStatus.PAID]: 'Paid',
  };
  return statusMap[status] || 'Unknown';
};

export const getPrimarySecondaryStatusLabel = (status: number): string => {
  const statusMap: { [key: number]: string } = {
    [PrimarySecondaryStatus.INACTIVE]: 'Inactive',
    [PrimarySecondaryStatus.ACTIVE]: 'Active',
  };
  return statusMap[status] || 'Unknown';
};
