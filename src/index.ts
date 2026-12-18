import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app =  new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

const facts: readonly string[] = [
        "Did you know Krash :ms-shark: can't swim?",
        "exitOne was *not* designed in California.",
        "Cats meow!",
        "Somebud probably refers to the different characters he has...",
        "Boop! :dino_dressed_like_robot_for_halloween: Protogens are part biological, part machine. (I think...)"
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

    app.command('/random-fact', async ({ command, ack, say }) => {
        // Acknowledge command request
        await ack();
        
        await say(`${getRandomFact()}`)
    });

    await app.start(process.env.PORT || 3000);

    app.logger.info('exitOne The Bot is running!');
})();
