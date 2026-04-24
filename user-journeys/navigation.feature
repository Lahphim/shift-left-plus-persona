Feature: User Journey - Use Main Navigation

  As a user visiting the site
  I want to use the main navigation menu
  So that I can easily move between the Home, About, and Contact pages

  Background:
    Given I am on the home page

  Scenario: Explore the navigation bar
    When I look at the site header
    Then I can see the logo or brand name "A11y FAIL SPA"
    When I explore the main navigation area
    Then I can see navigation links in the menu

  Scenario: Navigate between pages seamlessly
    When I click on the navigation link "เกี่ยวกับเรา"
    Then I can navigate to the About Us page
    When I click on the navigation link "ติดต่อเรา"
    Then I can navigate to the Contact Us page
    When I click on the navigation link "หน้าแรก"
    Then I can navigate back to the Home page

  Scenario: Verify overall accessibility
    When I use the main navigation menu
    Then the navigation component should be fully accessible and pass the AI Brain verification

