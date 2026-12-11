/**
 * Task Registry for Awake Tasks
 * Each task module registers itself here so the main app can discover and launch it.
 */
window.AwakeTaskRegistry = {
  tasks: [],

  register(taskModule) {
    if (!taskModule || !taskModule.id) {
      throw new Error("Task module must define an 'id'.");
    }
    const existingIndex = this.tasks.findIndex((t) => t.id === taskModule.id);
    if (existingIndex >= 0) {
      this.tasks[existingIndex] = taskModule;
    } else {
      this.tasks.push(taskModule);
    }
  },

  getAll() {
    return this.tasks;
  },

  getByGroup(group = "intra") {
    return this.tasks.filter((t) => (t.group || "intra") === group);
  },

  getById(id) {
    return this.tasks.find((t) => t.id === id);
  },
};
