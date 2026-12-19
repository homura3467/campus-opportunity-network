import { Alert, Linking } from 'react-native';

export function normalizeUrl(url) {
  const u = (url || '').trim();
  if (!u) return '';
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
}

// Every outbound link (ads, affiliate products, promo posts, portfolio)
// goes through this — a short "you're leaving Campus" confirmation so
// nobody lands on a login/payment page by accident.
export function openExternal(url, { title = 'Meninggalkan Campus', note } = {}) {
  const target = normalizeUrl(url);
  if (!target) return;
  Alert.alert(
    title,
    `${note ? `${note}\n\n` : ''}Kau akan membuka pautan luar:\n${target}\n\nJangan kongsi kata laluan atau OTP.`,
    [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Buka',
        onPress: () =>
          Linking.openURL(target).catch(() => Alert.alert('Tak boleh buka pautan', target)),
      },
    ]
  );
}
