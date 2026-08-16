const KEY = "quickkart_selected_address";

export function getSelectedAddress() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function setSelectedAddress(address) {
  localStorage.setItem(KEY, JSON.stringify(address));
}
