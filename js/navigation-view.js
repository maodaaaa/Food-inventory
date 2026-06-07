export function switchView(elements, view) {
  elements.appTabs.forEach((button) => {
    const isActive = button.dataset.view === view;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });

  elements.viewPanels.forEach((panel) => {
    const isActive = panel.dataset.panel === view;
    panel.classList.toggle("active", isActive);
    panel.hidden = !isActive;
  });
}
