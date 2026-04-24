Feature: User Journey - Navigate Contact Us Page

  As a user visiting the site
  I want to find the contact details on the Contact Us page
  So that I can reach out to the organization

  Background:
    Given I am on the home page
    And I click the navigation link "ติดต่อเรา"

  Scenario: Review contact page content
    When I read the contact page
    Then I can see the contact details displayed

  Scenario: Navigate using vague link
    When I want to return to the home page
    And I find a button labeled "กดตรงนี้"
    Then I can click it and navigate back

  Scenario: Verify overall accessibility
    When I complete my tasks on the Contact Us page
    Then the overall experience should be fully accessible and pass the AI Brain verification

