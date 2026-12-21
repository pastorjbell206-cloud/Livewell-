import { describe, it, expect } from "vitest";
import { BOOK_REVIEW_ESV_NOTICE, BOOK_REVIEWS, bookReview, reviewText } from "./bookReviews";

const APPROVED = [
  "Stephen Wolfe's The Case for Christian Nationalism deserves a fair hearing.",
  "Here is the strongest version of his case. For Wolfe, nations are natural. Belonging to a people did not begin with sin, so nations, he argues, are good, though he grants this can be abused, and a nation may rightly seek its good together. A Christian nation's laws can aim at its good in Christ, so government should care about God's whole law, duties to God included. He also describes a Christian prince who leads his people toward that good. Keeping faith private forgets that Jesus is Lord of all of life. Loving your people and place is not itself a sin. And no society is neutral. Wolfe is right to press those points.",
  "But that is only part of the story.",
  'My first concern is the prince. Wolfe calls him "a sort of national god," though he adds that the prince is not divine, not an object of worship, and not a means of saving grace. He also calls him "the closest image of God on earth," who "brings God near to the people" (pp. 287-88, as quoted in Shenvi\'s review). He says elsewhere that "civil leaders exercise civil power only" (p. 300, as quoted in Brad Green\'s review). Still, this language gives a civil office a spiritual weight Scripture gives to Christ and his church. A ruler is God\'s servant for your good (Romans 13:4), but God draws near through his Son, Word and Spirit, not a throne.',
  'My second concern is the sword. Wolfe argues that a Christian magistrate may punish false teachers, heretics, blasphemers and idolaters for outward expressions of error. He agrees the state cannot force belief. His claim is narrower: outward teaching and worship he judges harmful may be restrained by civil power. Here Baptists part ways with him. The Baptist Faith and Message 2000 says the state has "no right to impose penalties for religious opinions of any kind." It calls a free church in a free state the Christian ideal, which implies "the right to form and propagate opinions in the sphere of religion without interference by the civil power." That right covers what people say and teach, not only private belief. When the state guards true religion by force, the church may lean on the sword instead of the Word.',
  'My third concern is the Fall. Wolfe says fallen man keeps his original instincts and that preferring one\'s own nation and countrymen "is natural and, therefore, good" (pp. 150-51, as quoted in Shenvi\'s review). He grants that these instincts are often abused. But the heart is deceitful above all things (Jeremiah 17:9), and what is natural is not therefore safe. Love of people and place is a gift, easily bent into pride and contempt for the stranger.',
  'My fourth concern is the church. God gathers one people "from every nation, from all tribes and peoples and languages" (Revelation 7:9). Our deepest belonging is not to any earthly nation.',
  "Christians need not withdraw from public life. Vote, serve, speak, and pray for your leaders, as witnesses to a kingdom no prince can build. Read Wolfe. Then read the Gospels and see how Jesus handled power. He did not take the throne the crowds offered. He took up a cross.",
].join("\n\n");

describe("the Wolfe review", () => {
  const review = bookReview("the-case-for-christian-nationalism");

  it("is on the shelf under Stephen Wolfe, Canon Press, 2022", () => {
    expect(review).toBeTruthy();
    expect(review!.title).toBe("The Case for Christian Nationalism");
    expect(review!.author).toBe("Stephen Wolfe");
    expect(review!.publisher).toBe("Canon Press");
    expect(review!.year).toBe(2022);
    expect(BOOK_REVIEWS.map((r) => r.slug)).toContain("the-case-for-christian-nationalism");
  });

  it("keeps the approved review text word for word", () => {
    expect(reviewText(review!)).toBe(APPROVED);
    expect(reviewText(review!)).not.toMatch(/[—]/);
  });

  it("carries the ESV notice the shelf was given", () => {
    expect(BOOK_REVIEW_ESV_NOTICE).toBe(
      "Scripture quotations are from the ESV Bible (The Holy Bible, English Standard Version), copyright 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved. ESV Text Edition: 2025. The ESV text may not be quoted in any publication made available to the public by a Creative Commons license.",
    );
  });

  it("names none of the churches the standing rule keeps off the site", () => {
    const blob = `${reviewText(review!)} ${BOOK_REVIEW_ESV_NOTICE}`;
    expect(blob).not.toMatch(/Redemption Church|Gather Church|First Baptist Church of Fenton|former church|former atheist/i);
  });
});
