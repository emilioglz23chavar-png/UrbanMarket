import { createApp } from "./http/app.js";
const PORT = Number(process.env.PORT ?? 4000);
createApp().listen(PORT,()=>console.log(`UrbanMarket API disponible en http://localhost:${PORT}/api`));
