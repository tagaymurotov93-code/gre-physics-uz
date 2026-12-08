/* Hodisalarga ulash va G.xabar interfeysi. */

G.on("view", (st) => {
  if (st.view === "home" || st.view === "profil")
    show().then(() => {
      if (G.state.view === "home") askWrite();
    });
});

if (G.state.view === "home" || G.state.view === "profil") show().then(askWrite);
G.xabar = {
  reload: () => {
    loaded = false;
    loading = null;
    return load();
  },
};
