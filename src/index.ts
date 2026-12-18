import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app =  new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

const facts: readonly string[] = [
        "Did you know? Krash :ms-shark: can't swim!",
        "Did you know? exitOne was *not* designed in California.",
        "Did you know? Cats meow!",
        "Did you know? Somebud probably refers to the different characters he has...",
        "Boop! (Did you know?) :dino_dressed_like_robot_for_halloween: Protogens are part biological, part machine. (I think...)",
        "Did you know? exitOne was Somebud's first official sona!",
        "Did you know? These facts are a bit self-centered.",
        "Did you know? Somebud is so dedicated to the name he has @Somebud0180 (or @Somebud) as his handle almost everywhere!",
        "Did you know? I am not an AI. But I might be an actual idi-",
        "Did you know? Me neither."
    ];

function getRandomFact(): string {
    let min = Math.ceil(0);
    let max = Math.floor(facts.length - 1)
    let rand = Math.floor(Math.random() * (max - min + 1)) + min;


    return facts[rand]!;
}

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

    app.command('/random-fact', async ({ ack, say, client }) => {
        // Acknowledge command request
        await ack();
        
        const message = await say(getRandomFact());
        if (!message.channel || !message.ts) {
            app.logger.error('exitOne did not send a fact! Or Slack did not return a message or timestamp.');
            return;
        }

        await client.reactions.add({
            name: 'wp-idea',
            timestamp: message.ts,
            channel: message.channel,
        });
    });

    app.command('/delete-last-message', async ({ command, ack, client }) => {
        // Acknowledge command request
        await ack();

        const botIdentity = await client.auth.test();
        if (!botIdentity.user_id && !botIdentity.bot_id) {
            app.logger.error('Slack did not return the bot identity; cannot find the bot message to delete.');
            return;
        }

        let cursor: string | undefined;
        let lastChat;
        do {
            const chatHistory = await client.conversations.history({
                channel: command.channel_id,
                limit: 100,
                ...(cursor ? { cursor } : {}),
            });

            lastChat = chatHistory.messages?.find((message) =>
                (botIdentity.user_id && message.user === botIdentity.user_id) ||
                (botIdentity.bot_id && message.bot_id === botIdentity.bot_id)
            );
            cursor = chatHistory.response_metadata?.next_cursor || undefined;
        } while (!lastChat?.ts && cursor);

        if (!lastChat?.ts) {
            app.logger.error('exitOne did not find a message to delete! Or Slack did not return a message or timestamp.');
            return;
        }

        await client.chat.delete({
            channel: command.channel_id,
            ts: lastChat.ts,
        });
    });

    await app.start(process.env.PORT || 3000);

    app.logger.info('exitOne The Bot is running!');
})();
