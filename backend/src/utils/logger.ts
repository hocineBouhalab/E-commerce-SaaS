import { existsSync } from "node:fs";
import winston from "winston";

const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

const level = () => {
  const env = process.env.NODE_ENV || "development";
  return env === "development" ? "debug" : "warn";
};

const colors = {
  error: "red",
  warn: "yellow",
  info: "green",
  http: "magenta",
  debug: "white",
};

winston.addColors(colors);

const format = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss:ms" }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `[${info.timestamp}] ${info.level}: ${info.message}`,
  ),
);

const isContainer = existsSync("/.dockerenv");
const shouldWriteFileLogs =
  process.env.NODE_ENV !== "production" &&
  process.env.LOG_TO_FILE !== "false" &&
  !isContainer;

const transports = [
  new winston.transports.Console(),
  ...(shouldWriteFileLogs
    ? [
        new winston.transports.File({
          filename: "logs/error.log",
          level: "error",
          format: winston.format.uncolorize(),
        }),
        new winston.transports.File({
          filename: "logs/combined.log",
          format: winston.format.uncolorize(),
        }),
      ]
    : []),
];

const logger = winston.createLogger({
  level: level(),
  levels,
  format,
  transports,
});

export const morganStream = {
  write: (message: string) => {
    logger.http(message.trim());
  },
};

export default logger;

