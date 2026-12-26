export default defineNuxtPlugin(() => {
  const router = useRouter();

  for (const method of ["push", "replace"] as const) {
    const original = router[method];

    router[method] = (to) => {
      console.trace(method, to);
      return original(to);
    };
  }
});