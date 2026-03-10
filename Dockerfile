FROM node:22-alpine

WORKDIR /service

COPY package.json tsconfig.json ./
RUN npm install

COPY src /service/src
COPY tests /service/tests
COPY examples /service/examples
RUN npm run build

EXPOSE 8076

CMD ["npm", "run", "start"]
