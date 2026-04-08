export interface Address {
  id: number
  user_id: number
  name: string
  phone: string
  province: string
  city: string
  district: string
  detail: string
  is_default: boolean
  created_at: string
}

export interface AddressListData {
  list: Address[]
}

export interface AddAddressPayload {
  name: string
  phone: string
  province: string
  city: string
  district: string
  detail: string
  is_default: boolean
}
