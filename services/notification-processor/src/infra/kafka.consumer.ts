import { Kafka, Consumer, Producer, EachMessagePayload } from 'kafkajs';

const KAFKA_BROKERS = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
const KAFKA_CLIENT_ID = process.env.KAFKA_CLIENT_ID || 'notification-processor';
const KAFKA_GROUP_ID = 'notification-processor-group';
const KAFKA_TOPIC = 'notification.events';
const KAFKA_DLQ_TOPIC = 'notification.events.dlq';

class KafkaConsumer {
  private kafka: Kafka;
  private consumer: Consumer;
  private dlqProducer: Producer;

  constructor() {
    this.kafka = new Kafka({
      clientId: KAFKA_CLIENT_ID,
      brokers: KAFKA_BROKERS,
      retry: {
        initialRetryTime: 300,
        retries: 8,
        factor: 2,
        maxRetryTime: 30000,
      },
    });

    this.consumer = this.kafka.consumer({
      groupId: KAFKA_GROUP_ID,
      allowAutoTopicCreation: false,
    });

    this.dlqProducer = this.kafka.producer();
  }

  async connect(): Promise<void> {
    try {
      await this.consumer.connect();
      await this.consumer.subscribe({ topic: KAFKA_TOPIC });
      await this.dlqProducer.connect();
      console.log(`[INFO] Kafka consumer connected to ${KAFKA_TOPIC}`);
      console.log(`[INFO] DLQ producer connected to ${KAFKA_DLQ_TOPIC}`);
    } catch (error) {
      console.error('[ERROR] Kafka consumer connection failed:', error);
      throw error;
    }
  }

  async startConsuming(messageHandler: (payload: EachMessagePayload) => Promise<void>): Promise<void> {
    await this.consumer.run({
      autoCommit: false,
      eachMessage: async (payload) => {
        try {
          await messageHandler(payload);
        } catch (error: any) {
          console.error(`[ERROR] Processing failed, sending to DLQ:`, error.message);
          try {
            await this.dlqProducer.send({
              topic: KAFKA_DLQ_TOPIC,
              messages: [{
                value: payload.message.value,
                headers: {
                  'x-error-message': error.message || 'unknown error',
                  'x-original-topic': payload.topic,
                  'x-original-partition': String(payload.partition),
                  'x-original-offset': payload.message.offset,
                  'x-failed-at': new Date().toISOString(),
                },
              }],
            });
            console.log(`[INFO] Message sent to DLQ at offset ${payload.message.offset}`);
          } catch (dlqError) {
            console.error('[ERROR] Failed to send to DLQ:', dlqError);
          }
          // Always commit offset so partition is never blocked
          await this.commitOffset(payload.topic, payload.partition, payload.message.offset);
        }
      },
    });
  }

  async commitOffset(topic: string, partition: number, offset: string): Promise<void> {
    await this.consumer.commitOffsets([{
      topic,
      partition,
      offset: (parseInt(offset) + 1).toString(),
    }]);
  }

  async disconnect(): Promise<void> {
    try {
      await this.dlqProducer.disconnect();
      await this.consumer.disconnect();
      console.log('[INFO] Kafka consumer disconnected');
    } catch (error) {
      console.error('[ERROR] Kafka disconnect error:', error);
    }
  }
}

export const kafkaConsumer = new KafkaConsumer();