
export const promtData = [
  {
    id: 1,
    messages: [
      {
        id: 1,
        name: "kinjal",
        message: "Hey!",
      },
      {
        id: 2,
        name: "bot",
        message: "Hey, Kinjal",
      },
      {
        id: 3,
        name: "bot",
        message: "How are you?",
      },
      {
        id: 4,
        name: "kinjal",
        message: "I am good, you?",
      },
      {
        id: 5,
        name: "bot",
        message: "I am good too!",
      },
      {
        id: 6,
        name: "kinjal",
        message: "That is good to hear!",
      },
      {
        id: 7,
        name: "bot",
        message: "How has your day been so far?",
      },
      {
        id: 8,
        name: "kinjal",
        message:
          "It has been good. I went for a run this morning and then had a nice breakfast. How about you?",
      },
      {
        id: 9,
        name: "bot",
        message: "I had a relaxing day. Just catching up on some reading.",
      },
    ],
    name: "bot",
    title:"Chat 1"
  },

  {
    id: 2,
    messages: [
      {
        id: 1,
        name: "kinjal",
        message: "Do you think AI sensing has future?",
      },
      {
        id: 2,
        name: "bot",
        message:
          "Absolutely! AI sensing has future. It has the potential to revolutionize the way we work. Most importantly, it can help us make better decisions.",
      },
    ],
    name: "bot",
    title:"Chat 2"
  },
  {
    id: 3,
    messages: [
      {
        id: 1,
        name: "kinjal",
        message: "What is your favorite book?",
      },
      {
        id: 2,
        name: "bot",
        message: "My favorite book is 'To Kill a Mockingbird' by Harper Lee. It is a classic and a must-read for everyone",
      },
    ],
    name: "bot",
    title:"Chat 3"
  },
  {
    id: 4,
    messages: [
      {
        id: 1,
        name: "kinjal",
        message: "What is your favorite movie?",
      },
      {
        id: 2,
        name: "bot",
        message: "I have many favorite movies. But if I had to choose one, it would be 'The Shawshank Redemption'.",
      },
    ],
    name: "bot",
    title:"Chat 4"
  },
  {
    id: 5,
    messages: [
      {
        id: 1,
        name: "kinjal",
        message: "What is your favorite TV show?",
      },
      {
        id: 2,
        name: "bot",
        message: "Breaking Bad is my favorite TV show. It is a masterpiece! What about you? What is your favorite TV show?",
      },
    ],
    name: "bot",
    title:"Chat 5"
  },
  {
    id: 6,
    messages: [
      {
        id: 1,
        name: "kinjal",
        message: "What is your favorite food?",
      },
      {
        id: 2,
        name: "bot",
        message: "I love pizza! It is my favorite food. What about you? What is your favorite food?",
      },
    ],
    name: "bot",
    title:"Chat 6"
  },
  {
    id: 7,
    messages: [
      {
        id: 1,
        name: "kinjal",
        message: "What is your favorite color?",
      },
      {
        id: 2,
        name: "bot",
        message: "color is blue. It is a calming and soothing color.",
      },
    ],
    name: "bot",
    title:"Chat 7"
  },
  {
    id: 8,
    messages: [
      {
        id: 1,
        name: "kinjal",
        message: "What is your favorite animal?",
      },
      {
        id: 2,
        name: "bot",
        message: "It would be a dog. They are loyal and loving animals.",
      },
    ],
    name: "bot",
    title:"Chat 8"
  },
];

export type PromtData = (typeof promtData)[number];

export const LoggedInUser = {
  id: 5,
  type: "human",
  email: "ais_service_user@deloitte.com"
};

export type LoggedInUser = typeof LoggedInUser;

export interface Message {
  type: string;
  message: string;
  files?: File[];
}

export interface User {
  id: number;
  messages: Message[];
  type: string;
}