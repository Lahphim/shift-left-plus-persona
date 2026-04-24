Feature: User Journey - Navigate Home Page

  As a user visiting the site
  I want to explore the home page
  So that I can understand the content and find information easily

  Background:
    Given I am on the home page

  Scenario: Read page headings and structure
    When I read the page headings
    Then I can see sections like "ส่วนที่ 1", "ข้อมูลเพิ่มเติม", and "เรื่องต่างๆ 1"

  Scenario: Read the main content descriptions
    When I read the main descriptions on the page
    Then I can see the content

  Scenario: Click on navigation links
    When I want to find more information
    And I click on links like "คลิกที่นี่" or "อ่านรายละเอียดเพิ่มเติม"
    Then I can click them and navigate

  Scenario: Verify overall accessibility
    When I complete my tasks on the home page
    Then the overall experience should be fully accessible and pass the AI Brain verification

