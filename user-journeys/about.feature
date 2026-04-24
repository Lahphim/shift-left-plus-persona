Feature: User Journey - Navigate About Us Page

  As a user visiting the site
  I want to learn about the organization on the About Us page
  So that I can understand their background and navigate back to the home page

  Background:
    Given I am on the home page
    And I click the navigation link "เกี่ยวกับเรา"

  Scenario: Read the page content
    When I read the page content and headings
    Then I can see the information displayed

  Scenario: Navigate back to the home page safely
    When I want to go back to the home page
    And I find a button labeled "กลับหน้าหลัก"
    Then I can click it and navigate back

  Scenario: Verify overall accessibility
    When I complete my tasks on the About Us page
    Then the overall experience should be fully accessible and pass the AI Brain verification

