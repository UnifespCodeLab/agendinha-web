export function usePushNotifications(id_usuario: number) {
  const { $api } = useNuxtApp();
  const config = useRuntimeConfig();
  const token = useCookie<string | null>("token");
  const headers = () => ({ Authorization: `Bearer ${token.value}` });

  async function getEndpoint() {
    const reg = await navigator.serviceWorker.ready;
    return (await reg.pushManager.getSubscription())?.endpoint ?? null;
  }

  const supported = () =>
    import.meta.client &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window;

  async function syncSubscription(prefs?: { appointments: boolean; aparte: boolean }) {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(config.public.vapidPublicKey as string),
      });
    }
    const json = sub.toJSON();
    await $api("/push/subscriptions", {
      method: "POST",
      body: {
        id_usuario,
        endpoint: json.endpoint,
        p256dh: json.keys?.p256dh,
        auth: json.keys?.auth,
        // só envia as preferências quando elas forem informadas
        ...(prefs && {
          pref_agendamentos: prefs.appointments,
          pref_aparte: prefs.aparte,
        }),
      },
      headers: headers(),
    });
  }

  async function enable(): Promise<boolean> {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return false;
    await syncSubscription();
    return true;
  }

  async function savePreferences(prefs: { appointments: boolean; aparte: boolean }) {
    const endpoint = await getEndpoint();
    if (!endpoint) return;
    await $api("/push/subscriptions/preferencias", {
      method: "PATCH",
      body: {
        id_usuario,
        endpoint,
        pref_agendamentos: prefs.appointments,
        pref_aparte: prefs.aparte,
      },
      headers: headers(),
    });
  }

  async function disable() {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (!sub) return;
    const endpoint = sub.endpoint;
    await sub.unsubscribe();
    try {
      await $api("/push/subscriptions/remover", {
        method: "DELETE",
        body: { id_usuario, endpoint },
        headers: headers(),
      });
    } catch (e) {
      console.warn(e);
    }
  }

  return { supported, syncSubscription, savePreferences, enable, disable };
}