import { PollyClient, SynthesizeSpeechCommand } from "@aws-sdk/client-polly";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

const polly = new PollyClient({
  region: process.env.AWS_REGION
});

async function testPolly() {

  const command = new SynthesizeSpeechCommand({
    OutputFormat: "mp3",
    Text: "Hello. Your AI inventory assistant is working.",
    VoiceId: "Joanna"
  });

  const response = await polly.send(command);

  const audioStream = response.AudioStream;

  const writeStream = fs.createWriteStream("speech.mp3");
  audioStream.pipe(writeStream);

  console.log("Speech file saved as speech.mp3");

}

testPolly();