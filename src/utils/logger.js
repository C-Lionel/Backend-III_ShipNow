import winston from "winston";
import "winston-daily-rotate-file";
import { config } from "../config/config.js";

// Niveles personalizados de logging.
const levels = {
  fatal: 0,
  error: 1,
  warning: 2,
  info: 3,
  http: 4,
  debug: 5
};

winston.addColors({
  fatal: "red bold",
  error: "red",
  warning: "yellow",
  info: "green",
  http: "cyan",
  debug: "magenta"
});

// Formato de los mensajes.
const logFormat = winston.format.printf(
  ({ timestamp, level, message }) => {
    return `${timestamp} [${level}] ${message}`;
  }
);

const transports = [];

// Mostrar logs en consola durante desarrollo.
if (config.nodeEnv === "development") {
  transports.push(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp({
          format: "YYYY-MM-DD HH:mm:ss"
        }),
        winston.format.colorize({ level: true }),
        logFormat
      )
    })
  );
}

// Guardar logs en archivos fuera del entorno de testing.
if (config.nodeEnv !== "test") {
  transports.push(
    new winston.transports.DailyRotateFile({
      dirname: "logs",
      filename: "error-%DATE%.log",
      datePattern: "YYYY-MM-DD",
      level: "error",
      maxSize: "10m",
      maxFiles: "14d",
      createSymlink: true,
      symlinkName: "error.log"
    }),

    new winston.transports.DailyRotateFile({
      dirname: "logs",
      filename: "combined-%DATE%.log",
      datePattern: "YYYY-MM-DD",
      level: config.logLevel,
      maxSize: "10m",
      maxFiles: "14d",
      createSymlink: true,
      symlinkName: "combined.log"
    })
  );
}

// Logger centralizado.
const logger = winston.createLogger({
  levels,
  level: config.logLevel,
  silent: config.nodeEnv === "test",
  format: winston.format.combine(
    winston.format.timestamp({
      format: "YYYY-MM-DD HH:mm:ss"
    }),
    logFormat
  ),
  transports
});

export default logger;