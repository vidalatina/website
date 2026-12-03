// EmDash's Worker, as its Cloudflare guide sets it up. `EmDashWorker` is a named entrypoint: stored pages
// belong to the entrypoint that stored them, so the purge after a scheduled publish (Cron Trigger) reaches
// them only through it, not through an object-style default export.
export { EmDashRoom, EmDashRoomSite, EmDashWorker as default, PluginBridge } from "@emdash-cms/cloudflare/worker";
