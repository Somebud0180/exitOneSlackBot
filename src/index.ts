import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app =  new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

(async () => {
    app.event("member_joined_channel", async ({ event, say }) => {
        if (event.channel === process.env.CHANNEL_ID) {
            await say(`Hai <@${event.user}>! Welcome to the channel :hyper-dino-wave: ^w^`)
        }
    });

    app.command('/greet', async ({ command, ack, say }) => {
        // Acknowledge command request
        await ack();

        await say(`Hai <${command.text}>! Welcome to the channel :hyper-dino-wave: ^w^`)
    });

    await app.start(process.env.PORT || 3000);

    app.logger.info('exitOne The Bot is running!');
})();
